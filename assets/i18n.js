/* 언어 전환 — 한국어 원문은 HTML/데이터에 그대로 두고, 영어일 때만 치환합니다. */
(function () {
  const EN = {
    'hero.eyebrow': 'Pre-submission rejection check',
    'hero.title': 'Remove the rejection reason<br>before you submit.',
    'hero.lede': 'We check the things that actually get apps rejected on the App Store and Google Play — in code, config and product design — then give you a <b>BLOCKED / WARNING / CLEAR</b> verdict and fix prompts you can paste straight into Claude or Cursor. Everything runs in your browser; uploaded files never leave your device.',
    'hero.stat1': 'review rules',
    'hero.stat2': 'ways to check',
    'hero.stat3': 'server cost',
    'mode.repo.title': 'Scan a GitHub repo',
    'mode.repo.desc': 'Paste a public repo URL and we read its config files',
    'mode.files.title': 'Upload or paste files',
    'mode.files.desc': 'package.json, Info.plist, AndroidManifest.xml and more',
    'mode.ask.title': 'Self-assessment',
    'mode.ask.desc': 'No code needed — 25 questions',
    'repo.label': 'Public repository URL',
    'repo.btn': 'Start scan',
    'repo.adv': 'Optional · GitHub token / subfolder',
    'repo.token': 'GitHub token (optional)',
    'repo.tokenHint': 'Not required. Unauthenticated reads are limited to 60 requests an hour; add a token only if you scan repeatedly. It stays in your browser.',
    'repo.path': 'App folder (optional)',
    'repo.pathHint': 'For a monorepo, name the folder that holds the app.',
    'files.label': 'Choose files (multiple allowed)',
    'files.hint': 'Pick package.json · app.json · Info.plist · AndroidManifest.xml · PrivacyInfo.xcprivacy · build.gradle from your app folder for the most accurate result.',
    'files.paste': 'Or paste the contents',
    'files.btn': 'Diagnose',
    'files.sample': 'See a sample result',
    'ask.hint': 'No code knowledge needed. Pick what applies and we show the rejection risks and how to fix them. If you are unsure, choose "Unsure" — that becomes an item to confirm.',
    'ask.btn': 'Show my result',
    'ask.reset': 'Reset answers',
    'res.copyAll': 'Copy all fix prompts',
    'res.md': 'Save report .md',
    'res.print': 'Print / PDF',
    'res.clearTitle': 'No rejection signals in the items we checked.',
    'res.clearDesc': 'The automated check only sees signals in code and config. Demo accounts, the data safety form and screenshots are entered in the console — confirm them with the self-assessment too.',
    'res.checked': 'Show the rules we checked',
    'dl.title': 'Policy deadlines in force',
    'dl.lede': 'Store policies and laws change every year. Check these dates before you submit; each item links to the source.',
    'dl.note': 'Dates follow the official documents as of November 2026. Re-check the source right before submitting.',
    'price.title': 'Pricing',
    'price.lede': 'The diagnosis is free. Pay only when you need repeated checks or a team report.',
    'price.free.name': 'Free',
    'price.free.f1': 'Unlimited full-rule scans',
    'price.free.f2': 'BLOCKED / WARNING / CLEAR verdict',
    'price.free.f3': 'Copy fix prompts',
    'price.free.btn': 'Diagnose now',
    'price.pro.tag': 'Recommended',
    'price.pro.name': 'Pro report',
    'price.pro.unit': '/ per app',
    'price.pro.f1': '46-item rejection checklist + a fix prompt for each',
    'price.pro.f2': '25-item pre-submission console checklist',
    'price.pro.f3': '2026 deadlines summary · printable HTML + Markdown',
    'price.pro.btn': 'Get the pro pack ($9)',
    'price.pro.note': 'Card payment on Gumroad · instant HTML/Markdown download (Korean)',
    'price.consult.name': '1:1 review (Kmong)',
    'price.consult.unit': '/ case',
    'price.consult.f1': 'We cross-check your submission assets and screenshots',
    'price.consult.f2': 'Appeal wording if you already got a rejection',
    'price.consult.f3': 'Reply within 48 hours',
    'price.consult.btn': 'Ask on Kmong',
    'price.ad': 'Ad slot · AdSense (set client/slot in config.js)',
    'about.title': 'How the verdict is made',
    'about.h1': '1. Find the signals',
    'about.p1': 'Permission declarations, APIs, payment SDKs, third-party logins, staging hosts, placeholder text — the traces that lead to rejections.',
    'about.h2': '2. Check they pair up',
    'about.p2': 'Using the camera without a purpose string is a rejection; with one it passes. Signals are checked together with their counterpart, so it is not a keyword grep.',
    'about.h3': '3. Turn it into a fix',
    'about.p3': 'Each item becomes an evidence location, a fix, and an instruction you can paste into Claude or Cursor. Every finding names the guideline clause.',
    'foot.line': 'Pre-submission rejection checker. The diagnosis is advisory; the stores decide.',
    'foot.src': 'Rules are written from the Apple App Store Review Guidelines, Google Play policies and Apple privacy manifest requirements. Method credit: mjmirza/app-store-compliance (ORA 2.3). This app does not copy that project\u2019s data.',
    'foot.privacy': 'Files are processed only inside your browser. Repo scans read the selected public files from api.github.com.',
    'foot.name': 'Reject Guard'
  };

  const state = { lang: (localStorage.getItem('rg-lang') || 'ko') };
  const cache = new Map();

  function apply() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (!cache.has(key)) cache.set(key, el.innerHTML);
      el.innerHTML = state.lang === 'en' ? (EN[key] ?? cache.get(key)) : cache.get(key);
    });
  }

  window.I18N = {
    get lang() { return state.lang; },
    isEn() { return state.lang === 'en'; },
    t(ko, en) { return state.lang === 'en' ? en : ko; },
    pick(obj) {
      if (!obj) return '';
      if (typeof obj === 'string') return obj;
      return state.lang === 'en' ? (obj.en || obj.ko) : (obj.ko || obj.en);
    },
    set(lang) {
      state.lang = lang;
      localStorage.setItem('rg-lang', lang);
      apply();
      document.dispatchEvent(new CustomEvent('langchange'));
    },
    apply
  };
})();
