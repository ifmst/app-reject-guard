/* 리젝가드 UI */
(function () {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const T = (ko, en) => window.I18N.t(ko, en);
  const P = obj => window.I18N.pick(obj);
  const CFG = window.RG_CONFIG;

  const state = { mode: 'repo', docs: [], result: null, filter: 'all', source: '', answers: {} };

  const PLAT_LABEL = { apple: 'App Store', google: 'Google Play', toss: '토스 미니앱', any: '공통' };
  const SEV_LABEL = {
    critical: () => T('치명', 'Critical'),
    high: () => T('경고', 'High'),
    medium: () => T('참고', 'Notice')
  };

  /* ── 초기화 ── */
  function init() {
    $('#statRules').textContent = window.RULES.length;
    renderDeadlines();
    renderAssessment();
    bindModes();
    bindActions();
    applyConfig();
    window.I18N.apply();
    document.addEventListener('langchange', () => {
      renderDeadlines(); renderAssessment(); applyConfig();
      if (state.result) renderResult();
    });
    $('#langBtn').textContent = window.I18N.isEn() ? 'KO' : 'EN';
  }

  function applyConfig() {
    $('#proPrice').textContent = CFG.prices.pro;
    $('#consultPrice').textContent = CFG.prices.consult;
    const pro = $('#buyPro'), con = $('#buyConsult');
    pro.href = CFG.links.pro || '#pricing';
    con.href = CFG.links.consult || '#pricing';
    if (!CFG.links.pro) {
      pro.addEventListener('click', e => { if (!CFG.links.pro) { e.preventDefault(); toast(T('결제 링크는 config.js의 links.pro에 넣으면 바로 연결됩니다.', 'Add your Gumroad link to links.pro in config.js.')); } });
      $('#proNote').textContent = T('결제 링크는 config.js에서 교체할 수 있습니다.', 'Replace the Gumroad link in config.js.');
    } else { $('#proNote').textContent = T('Gumroad에서 결제 후 리포트를 받습니다.', 'Checkout on Gumroad, report delivered after payment.'); }
    if (!CFG.links.consult) {
      con.addEventListener('click', e => { if (!CFG.links.consult) { e.preventDefault(); toast(T('크몽 상품 링크를 config.js의 links.consult에 넣으세요.', 'Add your Kmong link to links.consult in config.js.')); } });
    }
  }

  /* ── 모드 전환 ── */
  function bindModes() {
    $$('.mode-card').forEach(btn => btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      $$('.mode-card').forEach(b => b.classList.toggle('is-active', b === btn));
      $('#panel-repo').hidden = state.mode !== 'repo';
      $('#panel-files').hidden = state.mode !== 'files';
      $('#panel-ask').hidden = state.mode !== 'ask';
    }));
    $$('[data-scroll]').forEach(b => b.addEventListener('click', () => {
      document.getElementById(b.dataset.scroll).scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  }

  /* ── 액션 ── */
  function bindActions() {
    $('#langBtn').addEventListener('click', () => {
      window.I18N.set(window.I18N.isEn() ? 'ko' : 'en');
      $('#langBtn').textContent = window.I18N.isEn() ? 'KO' : 'EN';
    });

    $('#repoScanBtn').addEventListener('click', scanRepoHandler);
    $('#repoUrl').addEventListener('keydown', e => { if (e.key === 'Enter') scanRepoHandler(); });

    $('#analyzeBtn').addEventListener('click', () => {
      const pasted = window.RGScanner.parsePaste($('#pasteArea').value);
      const fileDocs = state.docs.filter(d => d.sourceFile);
      const docs = fileDocs.concat(pasted);
      if (!docs.length) { toast(T('파일을 고르거나 내용을 붙여넣어 주세요.', 'Choose a file or paste contents first.')); return; }
      runScan(docs, T('파일 진단', 'File check'));
    });

    $('#fileInput').addEventListener('change', async e => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      const docs = await window.RGScanner.readFiles(files);
      state.docs = docs.map(d => Object.assign(d, { sourceFile: true }));
      $('#fileCount').textContent = T(`${docs.length}개 파일 준비됨 · `, `${docs.length} files ready · `) + docs.map(d => d.path).join(', ').slice(0, 120);
    });

    $('#sampleBtn').addEventListener('click', () => {
      $('#pasteArea').value = SAMPLE_PASTE;
      toast(T('샘플 3개 파일을 채웠어요. "진단하기"를 누르세요.', 'Sample files loaded. Press Diagnose.'));
    });
    $('#fileInput').addEventListener('change', () => {});

    $('#assessBtn').addEventListener('click', runAssessment);
    $('#askReset').addEventListener('click', () => { state.answers = {}; renderAssessment(); });

    $('#printBtn').addEventListener('click', () => window.print());
    $('#mdBtn').addEventListener('click', downloadMd);
    $('#copyAllBtn').addEventListener('click', copyAllPrompts);

    $('#findingList').addEventListener('click', e => {
      const btn = e.target.closest('[data-copy]');
      if (!btn) return;
      const idx = Number(btn.dataset.copy);
      const f = currentFindings()[idx];
      if (f) copyText(buildPrompt(f), T('수정 프롬프트를 복사했습니다.', 'Fix prompt copied.'));
    });

    $('#filterChips').addEventListener('click', e => {
      const chip = e.target.closest('[data-filter]');
      if (!chip) return;
      state.filter = chip.dataset.filter;
      renderResult();
    });
  }

  async function scanRepoHandler() {
    const url = $('#repoUrl').value.trim();
    if (!url) { toast(T('저장소 주소를 넣어 주세요.', 'Enter a repository URL.')); return; }
    const btn = $('#repoScanBtn');
    btn.disabled = true;
    $('#repoProgress').hidden = false;
    const setText = t => { $('#repoProgress .progress-text').textContent = t; };
    try {
      const { docs, meta } = await window.RGScanner.scanRepo(url, $('#ghToken').value.trim(), $('#repoPath').value.trim(), setText);
      state.docs = docs;
      state.source = `${meta.name}@${meta.ref}`;
      runScan(docs, T('저장소 진단', 'Repository check'));
    } catch (e) {
      const msg = String(e.message || e);
      if (/HTTP 403/.test(msg) && /rate limit/i.test(msg)) {
        toast(T('GitHub 조회 한도를 넘었습니다. 토큰을 넣거나 잠시 뒤 다시 시도하세요.', 'GitHub rate limit reached. Add a token or retry later.'));
      } else if (/HTTP 404/.test(msg)) {
        toast(T('저장소를 찾지 못했습니다. 공개 저장소인지 확인하세요.', 'Repository not found. Check that it is public.'));
      } else {
        toast(T('스캔 실패: ', 'Scan failed: ') + msg.slice(0, 120));
      }
    } finally {
      btn.disabled = false;
      $('#repoProgress').hidden = true;
    }
  }

  function runScan(docs, label) {
    state.docs = docs;
    const res = window.RGScanner.run(docs);
    state.result = { type: 'code', findings: res.findings, checked: res.checked, stats: res.stats, label, docs };
    state.filter = 'all';
    renderResult();
    $('#resultSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ── 자가진단 ── */
  function renderAssessment() {
    const list = $('#askList');
    if (!list) return;
    const items = window.ASSESSMENT.filter(a => CFG.includeToss || !a.toss);
    list.innerHTML = items.map(a => {
      const v = state.answers[a.id] || '';
      return `<div class="ask-item ${v && v !== a.safe ? 'is-risk' : ''}" data-qid="${a.id}">
        <p><span class="ask-cat">${P(a.cat)}</span>${P(a.q)}</p>
        <div class="seg">
          <button type="button" data-v="yes" class="${v === 'yes' ? 'on' : ''}">${T('예', 'Yes')}</button>
          <button type="button" data-v="no" class="${v === 'no' ? 'on' : ''}">${T('아니오', 'No')}</button>
          <button type="button" data-v="unk" class="${v === 'unk' ? 'on' : ''}">${T('모름', 'Unsure')}</button>
        </div>
      </div>`;
    }).join('');
    list.querySelectorAll('.seg button').forEach(btn => btn.addEventListener('click', () => {
      const item = btn.closest('.ask-item');
      state.answers[item.dataset.qid] = btn.dataset.v;
      renderAssessment();
    }));
  }

  function runAssessment() {
    const items = window.ASSESSMENT.filter(a => CFG.includeToss || !a.toss);
    const findings = [];
    items.forEach(a => {
      const v = state.answers[a.id];
      if (!v) return;
      if (v === a.safe) return;
      const unsure = v === 'unk';
      const sev = unsure ? (a.risk.sev === 'critical' ? 'high' : 'medium') : a.risk.sev;
      findings.push({
        rule: {
          id: 'ASK-' + a.id, plat: 'any', sev, ref: a.risk.ref,
          title: unsure ? { ko: '[확인 필요] ' + P({ ko: a.risk.title.ko, en: a.risk.title.en }), en: '[Confirm] ' + P(a.risk.title) } : a.risk.title,
          why: a.risk.why, fix: a.risk.fix
        },
        evidence: [{ path: T('자가진단 응답', 'Self-assessment answer'), line: 0, snippet: unsure ? T('모름으로 답변', 'Answered "unsure"') : (v === 'yes' ? T('예', 'Yes') : T('아니오', 'No')) }]
      });
    });
    findings.sort((x, y) => ({ critical: 0, high: 1, medium: 2 }[x.rule.sev] - { critical: 0, high: 1, medium: 2 }[y.rule.sev]));
    const stats = window.RGScanner.run([]).stats; // baseline clear
    const s = { critical: 0, high: 0, medium: 0 };
    findings.forEach(f => s[f.rule.sev]++);
    const score = Math.max(0, Math.min(100, 100 - s.critical * 22 - s.high * 8 - s.medium * 3));
    state.result = {
      type: 'ask', findings, checked: [], label: T('자가진단', 'Self-assessment'),
      stats: Object.assign(s, { score, verdict: s.critical ? 'blocked' : (s.high || s.medium ? 'warning' : 'clear') })
    };
    state.filter = 'all';
    renderResult();
    $('#resultSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ── 결과 렌더 ── */
  function currentFindings() { return state.result ? state.result.findings : []; }

  function filteredFindings() {
    const f = state.filter;
    if (f === 'all') return currentFindings();
    if (f === 'apple' || f === 'google' || f === 'toss') return currentFindings().filter(x => x.rule.plat === f);
    return currentFindings().filter(x => x.rule.sev === f);
  }

  function renderResult() {
    if (!state.result) return;
    const st = state.result.stats;
    const sec = $('#resultSection');
    sec.hidden = false;

    const num = $('#scoreNum');
    num.textContent = st.score;
    const deg = Math.round(st.score * 3.6);
    const color = st.verdict === 'blocked' ? 'var(--coral)' : st.verdict === 'warning' ? 'var(--amber)' : 'var(--green)';
    $('#scoreRing').style.background = `conic-gradient(${color} ${deg}deg, var(--bg-2) ${deg}deg)`;

    const badge = $('#verdictBadge');
    badge.className = 'verdict ' + st.verdict;
    badge.textContent = st.verdict === 'blocked' ? 'BLOCKED' : st.verdict === 'warning' ? 'WARNING' : 'CLEAR';
    $('#verdictDesc').textContent = st.verdict === 'blocked'
      ? T(`치명 ${st.critical}건이 있습니다. 이대로 제출하면 반려 가능성이 높습니다.`, `${st.critical} critical findings. Submitting as-is is likely to be rejected.`)
      : st.verdict === 'warning'
        ? T(`치명은 없지만 고칠 항목이 ${st.high + st.medium}건 있습니다. 제출 전 정리를 권합니다.`, `No critical findings, but ${st.high + st.medium} items to fix before submitting.`)
        : T('검사한 범위에서 반려 신호가 나오지 않았습니다. 자가진단도 함께 확인하세요.', 'No rejection signals in the checked scope. Confirm with the self-assessment too.');

    $('#counts').innerHTML = [
      ['critical', T('치명', 'Critical'), st.critical],
      ['high', T('경고', 'High'), st.high],
      ['medium', T('참고', 'Notice'), st.medium]
    ].map(([k, label, n]) => `<div class="count-pill"><b>${n}</b><span>${label}</span></div>`).join('');

    // 칩
    const chips = [['all', T('전체', 'All'), currentFindings().length]];
    ['critical', 'high', 'medium'].forEach(k => chips.push([k, SEV_LABEL[k](), st[k] || 0]));
    ['apple', 'google', 'toss'].forEach(k => {
      const n = currentFindings().filter(f => f.rule.plat === k).length;
      if (n) chips.push([k, PLAT_LABEL[k], n]);
    });
    $('#filterChips').innerHTML = chips.map(([k, label, n]) =>
      `<button class="chip ${state.filter === k ? 'is-on' : ''}" data-filter="${k}" type="button">${label} ${n}</button>`).join('');

    const list = filteredFindings();
    $('#findingList').innerHTML = list.map((f, i) => findingHtml(f, i)).join('');
    $('#emptyClear').hidden = currentFindings().length !== 0;

    if (state.result.checked && state.result.checked.length) {
      $('#checkedRules').hidden = false;
      const applicable = state.result.checked.filter(c => c.applicable);
      $('#checkedCount').textContent = T(`규칙 ${applicable.length}개 적용 · ${state.result.checked.length}개 중`, `${applicable.length} of ${state.result.checked.length} rules applied`);
      $('#checkedList').innerHTML = state.result.checked.map(c =>
        `<li class="${c.hit ? 'hit' : ''}">${c.hit ? '● ' : ''}${P(c.title)} <span class="muted">· ${c.id}${c.note ? ' · ' + c.note : ''}${c.applicable ? '' : ' · ' + T('해당 없음', 'not applicable')}</span></li>`).join('');
    } else {
      $('#checkedRules').hidden = true;
    }
  }

  function findingHtml(f, i) {
    const r = f.rule;
    const ev = (f.evidence || []).filter(e => e && e.snippet);
    const evHtml = ev.length ? `<details class="evidence"><summary>${T('근거 보기', 'Show evidence')} · ${ev[0].path}${ev[0].line ? ':' + ev[0].line : ''}</summary>${ev.map(e => `<code>${escapeHtml(e.path)}${e.line ? ':' + e.line : ''}\n${escapeHtml(e.snippet)}</code>`).join('')}</details>` : '';
    return `<article class="finding sev-${r.sev}">
      <div class="finding-top">
        <span class="pill ${r.sev}">${r.sev === 'critical' ? 'CRITICAL' : r.sev === 'high' ? 'HIGH' : 'NOTICE'}</span>
        <span class="pill plat">${PLAT_LABEL[r.plat] || '공통'}</span>
        <span class="ref">${escapeHtml(r.ref || '')}</span>
      </div>
      <h3>${escapeHtml(P(r.title))}</h3>
      <p class="why">${escapeHtml(P(r.why))}</p>
      <div class="fix"><b>${T('고치는 방법', 'How to fix')}</b>${escapeHtml(P(r.fix))}</div>
      ${evHtml}
      <div><button class="ghost-btn copy-btn" data-copy="${i}" type="button">${T('AI 수정 프롬프트 복사', 'Copy AI fix prompt')}</button></div>
    </article>`;
  }

  /* ── 프롬프트·리포트 ── */
  function buildPrompt(f) {
    const r = f.rule;
    const ev = (f.evidence || []).filter(e => e.snippet).map(e => `- ${e.path}${e.line ? ':' + e.line : ''} | ${e.snippet}`).join('\n');
    if (window.I18N.isEn()) {
      return [
        `App store review pre-check: ${P(r.title)}`,
        `Rule: ${r.ref}`,
        ev ? `Evidence:\n${ev}` : '',
        `Required change: ${P(r.fix)}`,
        `Constraints: keep existing behaviour and UI intact, change only what this rule needs, and reply with the files you changed and why.`
      ].filter(Boolean).join('\n\n');
    }
    return [
      `[앱 심사 반려 사전 점검] ${P(r.title)}`,
      `근거 규정: ${r.ref}`,
      ev ? `현재 코드/설정:\n${ev}` : '',
      `요청: ${P(r.fix)}`,
      `조건: 기존 기능과 화면은 그대로 두고 이 항목에 필요한 부분만 고쳐줘. 수정한 파일과 이유를 마지막에 요약하고, 같은 문제가 다른 곳에 또 있는지도 확인해줘.`
    ].filter(Boolean).join('\n\n');
  }

  function copyAllPrompts() {
    const fs = currentFindings();
    if (!fs.length) { toast(T('복사할 항목이 없습니다.', 'Nothing to copy.')); return; }
    const header = T(`아래 항목을 순서대로 수정해줘. 앱은 제출 직전 상태야.\n\n`, `Fix the items below in order. The app is about to be submitted.\n\n`);
    copyText(header + fs.map((f, i) => `## ${i + 1}. ${buildPrompt(f)}`).join('\n\n---\n\n'), T(`${fs.length}개 항목의 프롬프트를 복사했습니다.`, `Copied ${fs.length} prompts.`));
  }

  function buildMarkdown() {
    const st = state.result.stats;
    const lines = [];
    lines.push(`# ${T('리젝 리포트', 'Rejection report')} — ${state.result.label}`);
    lines.push('');
    lines.push(`- ${T('판정', 'Verdict')}: **${st.verdict.toUpperCase()}** (${st.score}/100)`);
    lines.push(`- ${T('치명', 'Critical')}: ${st.critical} · ${T('경고', 'High')}: ${st.high} · ${T('참고', 'Notice')}: ${st.medium}`);
    lines.push(`- ${T('검사 일시', 'Checked')}: ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`);
    lines.push('');
    currentFindings().forEach((f, i) => {
      const r = f.rule;
      lines.push(`## ${i + 1}. [${r.sev.toUpperCase()}] ${P(r.title)}`);
      lines.push(`- ${T('플랫폼', 'Platform')}: ${PLAT_LABEL[r.plat] || '공통'}`);
      lines.push(`- ${T('규정', 'Rule')}: ${r.ref}`);
      (f.evidence || []).filter(e => e.snippet).forEach(e => lines.push(`- ${T('근거', 'Evidence')}: \`${e.path}${e.line ? ':' + e.line : ''}\` — ${e.snippet}`));
      lines.push('');
      lines.push(`**${T('이유', 'Why')}** — ${P(r.why)}`);
      lines.push('');
      lines.push(`**${T('고치는 방법', 'Fix')}** — ${P(r.fix)}`);
      lines.push('');
      lines.push('```');
      lines.push(buildPrompt(f));
      lines.push('```');
      lines.push('');
    });
    lines.push('---');
    lines.push(T('이 리포트는 리젝가드로 만들었습니다. 진단은 참고용이며 최종 판정은 스토어 심사 결과입니다.', 'Generated with Reject Guard. Advisory only; the stores decide.'));
    return lines.join('\n');
  }

  function downloadMd() {
    if (!state.result) return;
    const blob = new Blob([buildMarkdown()], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `reject-report-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    toast(T('리포트를 저장했습니다.', 'Report saved.'));
  }

  /* ── 데드라인 ── */
  const DEADLINES = [
    { date: '2026-08-31', ko: 'Google Play · 신규 앱과 업데이트 모두 targetSdk 36(Android 16) 이상 필요', en: 'Google Play · new apps and updates must target API 36 (Android 16)',
      ko2: '연장 신청은 2026-11-01까지였습니다. 미충족 앱은 신규 사용자에게 노출되지 않습니다.', en2: 'Extensions ran to 1 Nov 2026; non-compliant apps lose new-user distribution.',
      url: 'https://support.google.com/googleplay/android-developer/answer/11926878' },
    { date: '2024-05-01', ko: 'Apple · required reason API에 승인된 사유 코드 필수 (ITMS-91053)', en: 'Apple · approved reasons required for required reason APIs (ITMS-91053)',
      ko2: 'UserDefaults·파일 타임스탬프·부팅 시간·디스크 공간·키보드 API를 쓰면 매니페스트에 사유를 적어야 합니다.', en2: 'Manifests must declare reasons for UserDefaults, timestamps, boot time, disk and keyboard APIs.',
      url: 'https://developer.apple.com/documentation/bundleresources/privacy-manifest-files' },
    { date: '2025-02-12', ko: 'Apple · 신규 앱이나 목록된 SDK를 추가하는 업데이트는 SDK 매니페스트·서명 포함', en: 'Apple · new apps and updates adding listed SDKs need the SDK manifest and signature',
      ko2: 'ITMS-91061로 반려됩니다.', en2: 'Fails with ITMS-91061.', url: 'https://developer.apple.com/support/third-party-SDK-requirements/' },
    { date: '2026-08-02', ko: 'EU AI Act · 제50조 투명성 의무 적용 (AI 생성 표시)', en: 'EU AI Act · Article 50 transparency duties apply (AI content disclosure)',
      ko2: 'EU 사용자에게 AI 생성물을 보여주는 앱은 표시 의무를 검토해야 합니다.', en2: 'Apps showing AI output to EU users should review disclosure duties.',
      url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj' },
    { date: '2027-08-31', ko: 'Google Play · 연례 API 레벨 상향 (예상, 2027년 판)', en: 'Google Play · annual API level bump (expected, 2027 edition)',
      ko2: '구글이 매년 8월 31일 상향해 왔습니다. 다음 타깃은 Android 17이 될 가능성이 큽니다.', en2: 'Google has raised it every 31 August; the next target is likely Android 17.',
      url: 'https://support.google.com/googleplay/android-developer/answer/11926878', predicted: true }
  ];

  function renderDeadlines() {
    const list = $('#deadlineList');
    if (!list) return;
    const today = new Date('2026-11-30T00:00:00+09:00');
    list.innerHTML = DEADLINES.map(d => {
      const dt = new Date(d.date + 'T00:00:00+09:00');
      const diff = Math.ceil((dt - today) / 86400000);
      const label = diff < 0 ? T('적용 중', 'In force') : diff === 0 ? 'D-DAY' : `D-${diff}`;
      const cls = diff < 0 ? '' : 'soon';
      return `<div class="deadline">
        <span class="date ${cls}">${d.date}<br><span class="muted" style="font-weight:600">${label}${d.predicted ? ' · ' + T('예상', 'est.') : ''}</span></span>
        <span class="what">${window.I18N.isEn() ? d.en : d.ko}<small>${window.I18N.isEn() ? d.en2 : d.ko2}</small></span>
        <a href="${d.url}" target="_blank" rel="noopener">${T('원문', 'Source')} ↗</a>
      </div>`;
    }).join('');
  }

  /* ── 유틸 ── */
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function copyText(text, msg) {
    const done = () => toast(msg);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast(T('복사에 실패했습니다. 직접 선택해 주세요.', 'Copy failed. Select the text manually.')); }
    document.body.removeChild(ta);
  }
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg; el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  const SAMPLE_PASTE = `--- package.json ---
{
  "name": "my-shop",
  "dependencies": {
    "expo": "~52.0.0",
    "expo-camera": "~15.0.0",
    "expo-image-picker": "~15.0.0",
    "expo-location": "~17.0.0",
    "firebase": "^10.0.0",
    "react-native-google-signin": "^12.0.0"
  },
  "expo": { "android": { "targetSdkVersion": 34 } }
}
--- Info.plist ---
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0">
<dict>
  <key>CFBundleIdentifier</key><string>com.example.myshop</string>
  <key>NSCameraUsageDescription</key><string>더 나은 서비스를 위해 필요합니다.</string>
  <key>NSPhotoLibraryUsageDescription</key><string></string>
</dict>
</plist>
--- AndroidManifest.xml ---
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <uses-permission android:name="android.permission.INTERNET"/>
  <uses-permission android:name="android.permission.MANAGE_EXTERNAL_STORAGE"/>
  <uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION"/>
  <application android:usesCleartextTraffic="true" android:allowBackup="true">
    <activity android:name=".MainActivity">
      <intent-filter>
        <action android:name="android.intent.action.MAIN"/>
      </intent-filter>
    </activity>
  </application>
</manifest>
--- api.js ---
export const API = 'https://staging.myshop.dev/api';
export const PAY = 'https://checkout.stripe.com/pay/cs_test_123';
export function signUp(email, password) { return firebase.auth().createUserWithEmailAndPassword(email, password); }`;

  document.addEventListener('DOMContentLoaded', init);
})();
