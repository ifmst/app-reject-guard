/* 스캐너 — 파일 종류 판별, 규칙 매칭, GitHub 공개 파일 수집 */
(function () {
  const SEV_ORDER = { critical: 0, high: 1, medium: 2 };

  function classify(name, text) {
    const n = (name || '').toLowerCase();
    if (/privacyinfo|xcprivacy/.test(n)) return 'privacy';
    if (n.endsWith('.plist') || /<plist/.test(text || '')) return 'plist';
    if (n.endsWith('androidmanifest.xml') || /<manifest/.test(text || '')) return 'manifest';
    if (n.endsWith('.gradle') || n.endsWith('.gradle.kts')) return 'gradle';
    if (n.endsWith('.json')) return 'json';
    if (/\.(js|jsx|ts|tsx|swift|kt|java|dart|m|mm|rb|py|cs)$/.test(n)) return 'source';
    if (/\.(yaml|yml)$/.test(n)) return 'yaml';
    return 'text';
  }

  function isCodeKind(kind) {
    return kind === 'source' || kind === 'json' || kind === 'yaml' || kind === 'text';
  }

  function docsFor(docs, scope) {
    if (!scope || scope === 'any') return docs;
    if (scope === 'code') return docs.filter(d => isCodeKind(d.kind));
    return docs.filter(d => d.kind === scope);
  }

  function findInDoc(doc, re) {
    let m;
    try { m = re.exec(doc.text); } catch (e) { return null; }
    if (!m) return null;
    const idx = m.index;
    const start = doc.text.lastIndexOf('\n', idx) + 1;
    let end = doc.text.indexOf('\n', idx);
    if (end < 0) end = doc.text.length;
    let line = doc.text.slice(start, end).trim();
    if (line.length > 220) line = line.slice(0, 220) + '…';
    const lineNo = doc.text.slice(0, idx).split('\n').length;
    return { path: doc.path, line: lineNo, snippet: line, match: m[0] };
  }

  function matchGroup(docs, group) {
    const pool = docsFor(docs, group.in);
    if (!pool.length) return { found: false, scopeMissing: true };
    const re = new RegExp(group.re, group.flags || 'i');
    for (const d of pool) {
      const hit = findInDoc(d, re);
      if (hit) return { found: true, hit };
    }
    return { found: false, scopeMissing: false };
  }

  function targetSdkValue(docs) {
    const pool = docs.filter(d => d.kind === 'gradle' || d.kind === 'json');
    for (const d of pool) {
      const m = /targetSdk(?:Version)?\s*[=:]\s*"?(\d{2})"?/.exec(d.text) ||
                /"targetSdkVersion"\s*:\s*(\d{2})/.exec(d.text) ||
                /targetSdkVersion\s+(\d{2})/.exec(d.text);
      if (m) {
        const idx = m.index;
        const lineNo = d.text.slice(0, idx).split('\n').length;
        const lineStart = d.text.lastIndexOf('\n', idx) + 1;
        let lineEnd = d.text.indexOf('\n', idx); if (lineEnd < 0) lineEnd = d.text.length;
        return { value: parseInt(m[1], 10), path: d.path, line: lineNo, snippet: d.text.slice(lineStart, lineEnd).trim().slice(0, 200) };
      }
    }
    return null;
  }

  function evalRule(rule, docs) {
    const scan = rule.scan || {};
    if (scan.op === 'targetSdkBelow') {
      const found = targetSdkValue(docs);
      if (!found) return { applicable: false, reason: 'targetSdk 값을 찾지 못함' };
      if (found.value < scan.n) {
        return { applicable: true, hit: true, evidence: [{ path: found.path, line: found.line, snippet: found.snippet }],
          note: 'targetSdk ' + found.value };
      }
      return { applicable: true, hit: false, note: 'targetSdk ' + found.value };
    }

    const evidence = [];
    for (const g of (scan.when || [])) {
      const r = matchGroup(docs, g);
      if (!r.found) return { applicable: false };
      if (r.hit) evidence.push(r.hit);
    }

    const counterparts = [].concat(scan.missing || [], scan.should || []);
    if (counterparts.length) {
      for (const g of counterparts) {
        const r = matchGroup(docs, g);
        if (r.found) return { applicable: true, hit: false, evidence };
      }
    }
    // when이 없는 규칙은 신호 기반이 아니라 조건 검사형이므로 여기 도달하지 않음
    return { applicable: true, hit: true, evidence };
  }

  function severityOf(rule) { return SEV_ORDER[rule.sev] ?? 3; }

  function run(docs) {
    const findings = [];
    const checked = [];
    for (const rule of window.RULES) {
      let res;
      try { res = evalRule(rule, docs); } catch (e) { res = { applicable: false }; }
      checked.push({ id: rule.id, title: rule.title, hit: !!res.hit, applicable: res.applicable, note: res.note });
      if (res.applicable && res.hit) findings.push({ rule, evidence: res.evidence || [], note: res.note });
    }
    findings.sort((a, b) => severityOf(a.rule) - severityOf(b.rule) || a.rule.id.localeCompare(b.rule.id));
    return { findings, checked, stats: statsOf(findings) };
  }

  function statsOf(findings) {
    const s = { critical: 0, high: 0, medium: 0 };
    findings.forEach(f => { s[f.rule.sev] = (s[f.rule.sev] || 0) + 1; });
    const score = Math.max(0, Math.min(100, 100 - s.critical * 22 - s.high * 8 - s.medium * 3));
    const verdict = s.critical > 0 ? 'blocked' : (s.high > 0 || s.medium > 0 ? 'warning' : 'clear');
    return Object.assign(s, { score, verdict });
  }

  /* ── 붙여넣기 텍스트를 여러 파일로 나누기 ── */
  function parsePaste(text) {
    if (!text.trim()) return [];
    const parts = text.split(/^\s*---\s*(?:파일명|file)?\s*:?\s*(.+?)\s*---\s*$/gim);
    const docs = [];
    if (parts.length > 1) {
      for (let i = 1; i < parts.length; i += 2) {
        const name = parts[i].trim();
        const body = parts[i + 1] || '';
        docs.push({ path: name, kind: classify(name, body), text: body });
      }
      return docs;
    }
    const guess = guessName(text);
    return [{ path: guess, kind: classify(guess, text), text }];
  }

  function guessName(text) {
    if (/<plist/.test(text)) return /\bPrivacyInfo\b|NSPrivacyAccessedAPITypes/.test(text) ? 'PrivacyInfo.xcprivacy' : 'Info.plist';
    if (/<manifest/.test(text)) return 'AndroidManifest.xml';
    if (/\btargetSdk\b|android\s*\{/.test(text)) return 'build.gradle';
    if (/\{[\s\S]*"(dependencies|expo|ios|android)"\s*:/.test(text)) return 'package.json';
    return 'pasted.txt';
  }

  /* ── GitHub ── */
  const CANDIDATE_PATTERNS = [
    /(^|\/)package\.json$/i,
    /(^|\/)app\.json$/i,
    /(^|\/)app\.config\.(js|ts)$/i,
    /(^|\/)Info\.plist$/i,
    /(^|\/)PrivacyInfo\.xcprivacy$/i,
    /(^|\/)AndroidManifest\.xml$/i,
    /(^|\/)build\.gradle(\.kts)?$/i,
    /(^|\/)Podfile$/i,
    /(^|\/)pubspec\.yaml$/i,
    /(^|\/)\.app-review-readiness\.json$/i
  ];

  async function ghGet(url, token) {
    const headers = { Accept: 'application/vnd.github+json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(url, { headers });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      const err = new Error('HTTP ' + res.status + ' ' + body.slice(0, 160));
      err.status = res.status;
      throw err;
    }
    return res;
  }

  async function ghRaw(owner, repo, path, ref, token) {
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(ref)}`;
    const res = await ghGet(url, token);
    const data = await res.json();
    if (data.content) return atob(data.content.replace(/\n/g, ''));
    if (data.download_url) {
      const raw = await fetch(data.download_url);
      return await raw.text();
    }
    return '';
  }

  function parseRepoInput(input) {
    let s = input.trim().replace(/\.git$/, '');
    s = s.replace(/^https?:\/\/(www\.)?github\.com\//i, '');
    const parts = s.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0], repo = parts[1];
    let ref = null, sub = '';
    if (parts[2] === 'tree' && parts.length > 3) { ref = parts[3]; sub = parts.slice(4).join('/'); }
    return { owner, repo, ref, sub };
  }

  async function scanRepo(input, token, subPath, onProgress) {
    const parsed = parseRepoInput(input);
    if (!parsed) throw new Error('저장소 주소를 확인하세요. 예: https://github.com/owner/repo');
    const { owner, repo } = parsed;
    onProgress && onProgress('저장소 정보를 확인하는 중…');
    const metaRes = await ghGet(`https://api.github.com/repos/${owner}/${repo}`, token);
    const meta = await metaRes.json();
    if (meta.private) throw new Error('비공개 저장소는 읽을 수 없습니다. 공개 저장소로 바꾸거나 파일을 직접 올려 주세요.');
    const ref = parsed.ref || meta.default_branch || 'main';
    const sub = (subPath || parsed.sub || '').replace(/^\/|\/$/g, '');

    onProgress && onProgress('파일 목록을 불러오는 중…');
    const treeRes = await ghGet(`https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(ref)}?recursive=1`, token);
    const tree = await treeRes.json();
    if (!tree.tree) throw new Error('파일 목록을 읽지 못했습니다. 기본 브랜치 이름을 확인해 주세요.');

    let paths = tree.tree.filter(t => t.type === 'blob').map(t => t.path);
    if (sub) paths = paths.filter(p => p.startsWith(sub + '/'));
    if (!paths.length) throw new Error('선택한 폴더에 파일이 없습니다.');

    const picked = [];
    const used = new Set();
    for (const pattern of CANDIDATE_PATTERNS) {
      const matches = paths.filter(p => pattern.test(p))
        .sort((a, b) => a.split('/').length - b.split('/').length || a.length - b.length);
      for (const m of matches.slice(0, 2)) {
        if (!used.has(m) && picked.length < (window.RG_CONFIG.maxFiles || 14)) { used.add(m); picked.push(m); }
      }
    }
    if (!picked.length) throw new Error('앱 설정 파일(package.json, Info.plist, AndroidManifest.xml 등)을 찾지 못했습니다. 하위 폴더를 지정해 보세요.');

    const docs = [];
    for (let i = 0; i < picked.length; i++) {
      const p = picked[i];
      onProgress && onProgress(`파일 읽는 중 ${i + 1}/${picked.length} · ${p}`);
      try {
        const text = await ghRaw(owner, repo, p, ref, token);
        if (text && text.length < 900000) docs.push({ path: p, kind: classify(p, text), text });
      } catch (e) { /* 개별 실패는 건너뜀 */ }
    }
    if (!docs.length) throw new Error('파일 내용을 읽지 못했습니다. 잠시 후 다시 시도하거나 파일을 직접 올려 주세요.');
    return { docs, meta: { owner, repo, ref, name: meta.full_name, stars: meta.stargazers_count } };
  }

  /* ── 파일 입력 ── */
  async function readFiles(fileList) {
    const docs = [];
    for (const f of fileList) {
      if (f.size > 900000) continue;
      const text = await f.text();
      docs.push({ path: f.name, kind: classify(f.name, text), text });
    }
    return docs;
  }

  window.RGScanner = { classify, run, parsePaste, scanRepo, readFiles, guessName };
})();
