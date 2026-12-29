// Builds the subject pages, sitemap and subjects.css into dist/.
//   node tools/build-pages.cjs
const fs = require('fs'), path = require('path');
const { subjects } = require('../content/pages.cjs');
const topics = require('../content/topics.json');
const practice = [...require('../content/practice-science.cjs'), ...require('../content/practice-maths.cjs')];
const arabic = require('../content/arabic.cjs'), arSubjects = require('../content/arabic-subjects.cjs'), arTopics = require('../content/arabic-topics.cjs'), arHand = require('../content/arabic-home.cjs');
const DIST = path.join(__dirname, '../dist'), SITE = 'https://thekaizenapp.com';
const IOS = 'https://apps.apple.com/us/app/kaizen-learning-with-a-twist/id6792099629';
const PLAY = 'https://play.google.com/store/apps/details?id=com.kaizen.igcse';
// English addresses that also exist in Arabic, at /ar + the same address.
const twins = new Set([...arabic, ...Object.values(arHand)].map((a) => a.en).concat(subjects.map((s) => s.url), practice.map((t) => `/igcse/${t.subject}/${t.slug}/`)));
const to = (url, lang) => (lang === 'ar' && twins.has(url.split('#')[0]) ? '/ar' + url : url);
const today = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10);
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Arabic text: formulas, numbers with units and English terms keep their left-to-right order.
const bidi = (s) => String(s).split(/([^\u0600-\u06FF\u200e\u200f]+)/).map((part, i) => {
  if (i % 2 === 0) return e(part);
  let [, a, mid, b] = part.match(/^([\s=:.,/"]*)([^]*?)([\s=:.,"]*)$/);
  const n = (c) => mid.split(c).length - 1;
  if (n('(') > n(')')) { const k = mid.lastIndexOf('('); b = mid.slice(k) + b; mid = mid.slice(0, k).replace(/\s+$/, (w) => { b = w + b; return ''; }); }
  if (n(')') > n('(')) { const k = mid.indexOf(')') + 1; a += mid.slice(0, k); mid = mid.slice(k).replace(/^\s+/, (w) => { a += w; return ''; }); }
  return e(a) + (/[A-Za-z\u0370-\u03ff=×÷+−%°√→:/]/.test(mid) ? `<bdi dir="ltr">${u(mid)}</bdi>` : e(mid)) + e(b);
}).join('');
const tx = (s, lang) => (lang === 'ar' ? bidi(s) : e(s));
// Topic text: a number stays on the same line as its unit.
const u = (s) => e(s).replace(/(\d) (?=(?:[kcmdµ]?m|k?g|mg|[kM]?J|[kM]?Pa|k?N|k?W|[kcm]?m|dm|mol|ms|s|h|min|V|A|Hz|Ω|°C|%)(?![a-z]))/g, '$1\u00a0');
const sat = subjects.find((s) => s.id === 'sat'), as = subjects.find((s) => s.id === 'as-level-physics');
const igcse = subjects.filter((s) => s.url.startsWith('/igcse/')), bac = subjects.filter((s) => s.url.startsWith('/egyptian-baccalaureate/'));

const badges = (cls = '') => `<div class="store-row ${cls}">
            <a class="app-store-badge-link" href="${IOS}" target="_blank" rel="noopener noreferrer" aria-label="Download Kaizen on the App Store"><img class="app-store-badge app-store-badge-hero" src="https://toolbox.marketingtools.apple.com/api/badges/download-on-the-app-store/black/en-us?size=250x83" alt="Download on the App Store" width="156" height="52" /></a>
            <a class="app-store-badge-link play-badge-link" href="${PLAY}" target="_blank" rel="noopener noreferrer" aria-label="Get Kaizen on Google Play"><img class="play-badge play-badge-hero" src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" alt="Get it on Google Play" width="196" height="76" /></a>
          </div>`;

// Text around the page content, in both languages.
const UI = {
  en: { skip: 'Skip to content', home: 'Home', root: '/', menu: 'Open menu', motto: 'Improve a little, every day.', get: 'Get the app',
    nav: [['/subjects/', 'Subjects'], ['/igcse/', 'IGCSE'], ['/sat/', 'SAT'], ['/study-app/', 'AI study app'], ['/contact/', 'Contact']],
    foot: [['/subjects/', 'Subjects'], ['/igcse/', 'IGCSE'], ['/egyptian-baccalaureate/', 'Egyptian Baccalaureate'], ['/sat/', 'SAT'], ['/study-app/', 'AI study app'], ['/collaborations/', 'Collaborations'], ['/contact/', 'Contact'], ['/privacy/', 'Privacy']],
    legal: 'Kaizen. All rights reserved. IGCSE, AS Level and SAT are trademarks of their owners, who are not affiliated with Kaizen and do not endorse it.' },
  ar: { skip: 'انتقل إلى المحتوى', home: 'الرئيسية', root: '/ar/', menu: 'افتح القائمة', motto: 'تقدّم قليلًا كل يوم.', get: 'حمّل التطبيق',
    nav: [['/ar/subjects/', 'المواد'], ['/ar/igcse/', 'IGCSE'], ['/ar/egyptian-baccalaureate/', 'البكالوريا المصرية'], ['/ar/sat/', 'SAT'], ['/ar/contact/', 'تواصل معنا']],
    homeNav: [['/ar/#how-it-works', 'كيف يعمل'], ['/ar/#categories', 'المواد'], ['/ar/#class-mode', 'للمعلمين'], ['/ar/collaborations/', 'الشراكات'], ['/ar/contact/', 'تواصل معنا']],
    foot: [['/ar/subjects/', 'المواد'], ['/ar/igcse/', 'IGCSE'], ['/ar/egyptian-baccalaureate/', 'البكالوريا المصرية'], ['/ar/sat/', 'SAT'], ['/ar/study-app/', 'تطبيق المذاكرة'], ['/ar/collaborations/', 'الشراكات'], ['/ar/contact/', 'تواصل معنا'], ['/privacy/', 'الخصوصية']],
    legal: 'كايزن. جميع الحقوق محفوظة. IGCSE وSAT علامتان تجاريتان لأصحابهما، ولا علاقة لهم بكايزن ولا يرعونه.' },
};

const bare = (url) => url.replace(/^\/ar\//, '/');
const alternates = (url) => (twins.has(bare(url)) ? `
    <link rel="alternate" hreflang="en" href="${SITE}${bare(url)}" />
    <link rel="alternate" hreflang="ar" href="${SITE}/ar${bare(url)}" />
    <link rel="alternate" hreflang="x-default" href="${SITE}${bare(url)}" />` : '');
// Links to the same page in the other language, or to that language's home page.
const langSwitch = (url, lang) => (lang === 'ar' ? `<a class="lang-switch" href="${bare(url)}" lang="en" hreflang="en">English</a>` : `<a class="lang-switch" href="${twins.has(url) ? '/ar' + url : '/ar/'}" lang="ar" hreflang="ar">العربية</a>`);
const header = (url, lang, nav = UI[lang].nav, plain) => {
  const ui = UI[lang], here = (l) => (l === url || (l === to('/igcse/', lang) && url.startsWith(l)) ? ' aria-current="page"' : '');
  return `<header class="site-header">
      <a class="brand" href="${ui.root}" aria-label="Kaizen"><span class="brand-mark" aria-hidden="true">K</span><span class="brand-name">Kaizen</span></a>
      ${langSwitch(url, lang)}
${plain ? '' : `      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav"><span></span><span></span><span></span><span class="sr-only">${ui.menu}</span></button>
`}      <nav class="main-nav" id="main-nav" aria-label="${lang === 'ar' ? 'القائمة الرئيسية' : 'Main navigation'}">
        ${nav.map(([l, n]) => `<a href="${l}"${here(l)}>${n}</a>`).join('\n        ')}
        <a class="button button-primary nav-get" href="/download/">${ui.get}</a>${plain ? '' : `
        <button class="theme-toggle" type="button" aria-label="${lang === 'ar' ? 'الوضع الداكن' : 'Switch to dark theme'}"><span class="theme-icon" aria-hidden="true">◐</span></button>`}
      </nav>
    </header>`;
};
const footer = (url, lang, plain) => {
  const ui = UI[lang];
  return `<footer class="site-footer section-shell">
      <a class="brand" href="${ui.root}"><span class="brand-mark" aria-hidden="true">K</span><span class="brand-name">Kaizen</span></a>
      <p>${ui.motto}</p>
      <nav aria-label="${lang === 'ar' ? 'روابط أسفل الصفحة' : 'Footer navigation'}">${ui.foot.map(([l, n]) => `<a href="${l}">${n}</a>`).join('')}${langSwitch(url, lang).replace(' class="lang-switch"', '')}</nav>
      <small>© <span data-year>${plain ? today.slice(0, 4) : ''}</span> ${ui.legal}</small>
    </footer>`;
};

function shell({ url, title, desc, crumbs, body, ld = [], noindex, script, plain, lang = 'en' }) {
  const ui = UI[lang];
  const trail = [[ui.home, ui.root], ...crumbs];
  const graph = [{ '@type': 'BreadcrumbList', itemListElement: trail.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) }, ...ld];
  return `<!doctype html>
<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#F6F1E6" />
    <title>${e(title)}</title>
    <meta name="description" content="${e(desc)}" />
    ${noindex ? '<meta name="robots" content="noindex" />\n    <meta name="referrer" content="no-referrer" />' : `<link rel="canonical" href="${SITE}${url}" />`}${noindex ? '' : alternates(url)}
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Kaizen" />
    <meta property="og:title" content="${e(title)}" />
    <meta property="og:description" content="${e(desc)}" />
    <meta property="og:url" content="${SITE}${url}" />
    <meta property="og:image" content="${SITE}/assets/og-kaizen.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="apple-itunes-app" content="app-id=6792099629" />
    <link rel="icon" type="image/png" sizes="192x192" href="/assets/kaizen-icon.png" />
    <link rel="apple-touch-icon" href="/assets/kaizen-icon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@400;500;700;800;900&family=Zen+Kaku+Gothic+New:wght@700;900${lang === 'ar' ? '&family=Cairo:wght@400;600;700;800;900' : ''}&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="/assets/styles.css" />
    <link rel="stylesheet" href="/assets/subjects.css" />
${plain ? '' : `    <script>document.documentElement.classList.add("js")</script>
    <script src="/assets/app.js" defer></script>
    <script src="/assets/pages.js" defer></script>${script ? `\n    <script src="${script}" defer></script>` : ''}
`}    <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
  </head>
  <body>
    <a class="skip-link" href="#main">${ui.skip}</a>
    ${header(url, lang, undefined, plain)}
    <main id="main" class="subject-main">
      <nav class="crumbs section-shell" aria-label="${lang === 'ar' ? 'مسار الصفحة' : 'Breadcrumb'}">${trail.map(([n, u], i) => (i === trail.length - 1 ? `<span aria-current="page">${e(n)}</span>` : `<a href="${u}">${e(n)}</a>`)).join('<i aria-hidden="true">/</i>')}</nav>
${body}
    </main>
    ${footer(url, lang, plain)}
  </body>
</html>
`;
}

// Characters shown beside each page title (exported from the app into dist/assets/home/fig).
const FACES = {
  physics: ['newton', 'einstein'], chemistry: ['mendeleev', 'curie'], biology: ['darwin', 'ibnsina'], maths: ['alkhwarizmi', 'pythagoras'],
  economics: ['smith', 'ibnkhaldun'], business: ['keynes', 'smith'], accounting: ['pacioli', 'lovelace'], 'computer-science': ['turing', 'hopper'],
  'combined-science': ['curie', 'newton'], 'as-level-physics': ['tesla', 'bohr'], sat: ['feynman', 'lovelace'],
  'bac-physics': ['alhaytham', 'newton'], 'bac-business': ['ibnkhaldun', 'keynes'], 'bac-chemistry': ['ibhayyan', 'curie'],
};
const faces = (ids) => `<div class="hero-faces" aria-hidden="true"><i></i>${ids.map((id) => `<img src="/assets/home/fig/${id}.svg" alt="" width="120" height="152" />`).join('')}<span><b>Correct!</b><em>+20</em></span></div>`;
const phone = (img, alt) => `<div class="hero-faces hero-phone"><i></i><div><img src="/assets/home/${img}.webp" width="720" height="1558" alt="${e(alt)}" /></div></div>`;
const hero = ({ kicker, h1, lede, stats, side, color, lang }) => `      <section class="subject-hero section-shell${side ? ' has-side' : ''}"${color ? ` style="--c:${color}"` : ''}>
        ${side || ''}
        <span class="section-kicker">${e(kicker)}</span>
        <h1>${e(h1)}</h1>
        <p class="hero-lede">${tx(lede, lang)}</p>
        ${badges()}
        ${stats ? `<dl class="subject-stats">${stats.map(([n, l]) => `<div><dt>${e(l)}</dt><dd><bdi>${e(n)}</bdi></dd></div>`).join('')}</dl>` : ''}
      </section>`;
// Arabic pages keep the question in English (the exam language) and explain it in Arabic.
const samples = (qs, ar) => `<ol class="sample-list" data-samples${ar ? ' dir="ltr"' : ''}>${qs.map(([q, o, a, x]) => `<li data-answer="${a}"><h3${ar ? ' lang="en"' : ''}>${e(q)}</h3><ul${ar ? ' lang="en"' : ''}>${o.map((t, i) => `<li><b>${'ABCD'[i]}</b> ${e(t)}</li>`).join('')}</ul><details${ar ? ' dir="rtl"' : ''}><summary>${ar ? 'اعرض الإجابة' : 'Show the answer'}</summary><p><strong${ar ? ' dir="ltr" lang="en"' : ''}>${'ABCD'[a]}. ${e(o[a])}</strong><br />${ar ? bidi(x) : e(x)}</p></details></li>`).join('')}</ol>`;
const cta = (h, p, lang) => `      <section class="closing-cta section-shell">
        <div><span class="section-kicker">${lang === 'ar' ? 'ابدأ اليوم' : 'START TODAY'}</span><h2>${e(h)}</h2><p>${e(p)}</p></div>
        <a class="button button-light" href="/download/">${lang === 'ar' ? 'حمّل كايزن' : 'Get Kaizen'} <span aria-hidden="true">${lang === 'ar' ? '↖' : '↗'}</span></a>
        <span class="cta-kanji" aria-hidden="true">改善</span>
      </section>`;
// Name of a subject in the page language; "1,800+" reads better in words in Arabic.
const label = (s, lang, key = 'name') => (lang === 'ar' ? arSubjects[s.id] : s)[key];
const many = (n) => 'أكثر من ' + n.replace('+', '');
const card = (s, small, lang) => `<a class="subject-card" href="${to(s.url, lang)}" style="--c:${s.color}"><span class="subject-icon" aria-hidden="true">${s.icon}</span><span class="subject-card-text"><strong>${e(small || label(s, lang))}</strong><small>${lang === 'ar' ? `${s.soon ? 'قريبًا · ' : ''}${many(s.count)} سؤال · ${s.levels} مستوى` : `${s.soon ? 'Coming soon · ' : ''}${s.count} questions · ${s.levels} levels`}</small></span><span class="subject-go" aria-hidden="true">${lang === 'ar' ? '←' : '→'}</span></a>`;
const faq = (items, lang) => `      <section class="subject-block section-shell">
        <h2>${lang === 'ar' ? 'أسئلة شائعة' : 'Common questions'}</h2>
        <div class="faq">${items.map(([q, a]) => `<details><summary>${tx(q, lang)}</summary><p>${tx(a, lang)}</p></details>`).join('')}</div>
      </section>`;
const unitGrid = (units, lang) => `<div class="unit-grid"${lang === 'ar' ? ' lang="en" dir="ltr"' : ''}>${units.map((u) => `<article class="unit-card"><h3>${e(u.title)}</h3><ul>${u.topics.filter((t) => t.toLowerCase() !== u.title.toLowerCase() || u.topics.length > 1).map((t) => `<li>${e(t)}</li>`).join('')}</ul></article>`).join('').replace(/<ul><\/ul>/g, '')}</div>`;
const tipGrid = (tips, lang) => `<div class="tip-grid">${tips.map(([h, p], i) => `<article><span>${i + 1}</span><h3>${tx(h, lang)}</h3><p>${tx(p, lang)}</p></article>`).join('')}</div>`;

const topicUrl = (t) => `/igcse/${t.subject}/${t.slug}/`;
const topicName = (t, lang) => (lang === 'ar' ? arTopics[`${t.subject}/${t.slug}`].name : t.name);
const topicLinks = (id, h, p, not, lang) => {
  const list = practice.filter((t) => t.subject === id && t !== not);
  return list.length ? `      <section class="subject-block section-shell">
        <h2>${e(h)}</h2>${p ? `\n        <p class="block-lede">${e(p)}</p>` : ''}
        <ul class="topic-links">${list.map((t) => `<li><a href="${to(topicUrl(t), lang)}">${tx(topicName(t, lang), lang)}</a></li>`).join('')}</ul>
      </section>` : '';
};
const tableHtml = (t, lang) => `<div class="table-scroll"><table class="topic-table"><thead><tr>${t.head.map((c) => `<th scope="col">${tx(c, lang)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${tx(c, lang)}</td>` : `<th scope="row">${tx(c, lang)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;

const pages = [];
const add = (p) => { if (!p.noindex) pages.push(p.url); const d = path.join(DIST, p.url); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), shell(p)); };

// All fixed words of a subject page, one set per language.
const SUBJECT = {
  en: {
    bac: 'Egyptian Baccalaureate', subjects: 'Subjects', kicker: (s, isB, isI) => (s.soon ? 'COMING SOON' : isB ? '2ND SECONDARY · ENGLISH' : isI ? 'IGCSE REVISION' : 'EXAM PRACTICE'), h1: (n) => `${n} questions by topic${n.length > 28 ? '' : ', one step at a time'}.`,
    stats: ['practice questions', 'short levels', 'units'], course: (n) => `${n} practice`, tryIt: (n) => `${n} quiz: questions with answers`, pick: 'Pick an answer and see why it is right.',
    free: (n) => `Free ${n} revision notes and topical questions`, freeText: 'Notes, a worked example and topical questions with answers. No sign-up.', topics: (n) => `${n} revision topics in Kaizen`, topicsText: 'Each topic is a short level: learn the idea, practise it, then try harder questions.',
    revise: (n) => `How to revise ${n}`, more: 'More subjects', start: (n) => `Start ${n} with one small level.`, soonStart: 'Start with Physics or Business today.', startText: 'A few minutes a day is enough to keep moving.',
    faq: (s, n) => [
      ...(s.soon ? [['When will it be in the app?', 'The course is written and is being prepared for release. Physics and Business Administration are already in the app.']] : []),
      [`Is Kaizen free for ${n}?`, 'Kaizen is free to download on iPhone and Android, and you can start learning right away.'],
      ...(/IGCSE|AS Level/.test(n) ? [[`Does Kaizen have ${n} past papers?`, 'No. Kaizen has its own questions by topic, each with an answer and an explanation. Use them to fix one topic at a time, then practise full past papers from your exam board.']] : []),
      ['What happens when I get a question wrong?', 'You see a short explanation at once, and the question comes back later so you can fix it. You can also ask the AI tutor about the question on your screen.'],
      ['Does Kaizen replace my school or textbook?', 'No. It is practice. Use it next to your lessons and past papers to find weak topics and keep them fresh.'],
    ],
  },
  ar: {
    bac: 'البكالوريا المصرية', subjects: 'المواد', kicker: (s, isB, isI) => (s.soon ? 'قريبًا' : isB ? 'تانية ثانوي · بالإنجليزية' : isI ? 'مراجعة IGCSE' : 'تدريب على الامتحان'), h1: (n) => `${n}: خطوة صغيرة كل مرة.`,
    stats: ['سؤال تدريب', 'مستوى قصير', 'وحدات'], course: (n) => `تدريب ${n}`, tryIt: (n) => `جرّب أسئلة ${n}`, pick: 'السؤال بالإنجليزية كما في الامتحان، والشرح بالعربية. اختر إجابة لترى السبب.',
    free: (n) => `شرح ${n} وأسئلة مجانية لكل موضوع`, freeText: 'ملخص بالعربية ومثال محلول وأسئلة بإجاباتها. بلا تسجيل.', topics: (n) => `موضوعات ${n} في كايزن`, topicsText: 'كل موضوع مستوى قصير: تعلّم الفكرة، تدرّب عليها، ثم جرّب أسئلة أصعب. الأسماء بالإنجليزية كما في التطبيق.',
    revise: (n) => `كيف تذاكر ${n}؟`, more: 'مواد أخرى', start: (n) => `ابدأ ${n} بمستوى صغير واحد.`, soonStart: 'ابدأ اليوم بالفيزياء أو إدارة الأعمال.', startText: 'دقائق قليلة كل يوم تكفي لتستمر.',
    faq: (s, n) => [
      ...(s.soon ? [['متى تتوفر المادة في التطبيق؟', 'كُتبت المادة ويجري تجهيزها للنشر. الفيزياء وإدارة الأعمال متاحتان الآن في التطبيق.']] : []),
      ['هل الدروس باللغة العربية؟', 'لا. الدروس والأسئلة داخل التطبيق باللغة الإنجليزية، لأنها لغة الامتحان. أما هذا الموقع فبالعربية.'],
      ['هل التطبيق مجاني؟', 'تحميل كايزن مجاني على آيفون وأندرويد، ويمكنك أن تبدأ التعلم مباشرة.'],
      ['ماذا يحدث عندما أخطئ في سؤال؟', 'ترى شرحًا قصيرًا فورًا، ثم يعود السؤال لاحقًا لتصحّحه. ويمكنك أيضًا أن تسأل المدرّس الذكي عن السؤال الذي أمامك.'],
      ['هل يغني كايزن عن المدرسة أو الكتاب؟', 'لا، هو للتدريب. استخدمه مع دروسك والامتحانات السابقة لتكتشف نقاط ضعفك وتراجعها.'],
    ],
  },
};
for (const lang of ['en', 'ar']) for (const s of subjects) {
  if (lang === 'ar' && !arSubjects[s.id].why) continue; // SAT has its own page in arabic.cjs
  const isI = igcse.includes(s), isB = bac.includes(s), units = topics[s.id], w = SUBJECT[lang], c = lang === 'ar' ? { ...s, ...arSubjects[s.id] } : s, url = to(s.url, lang);
  const related = isB ? [...bac.filter((x) => x !== s), ...igcse.filter((x) => ['physics', 'chemistry', 'business', 'maths'].includes(x.id))] : isI ? igcse.filter((x) => x !== s).slice(0, 8) : [as, sat, ...igcse].filter((x) => x !== s).slice(0, 6);
  add({
    url, title: c.title, desc: c.desc, lang,
    crumbs: [isB ? [w.bac, to('/egyptian-baccalaureate/', lang)] : isI ? ['IGCSE', to('/igcse/', lang)] : [w.subjects, to('/subjects/', lang)], [c.short, url]],
    ld: [{ '@type': 'Course', name: w.course(c.name), description: c.desc, url: SITE + url, inLanguage: 'en', provider: { '@type': 'Organization', name: 'Kaizen', url: SITE + '/' } }],
    body: `${hero({ kicker: w.kicker(s, isB, isI), h1: w.h1(c.name), lede: c.lede, stats: [[s.count, w.stats[0]], [s.levels, w.stats[1]], [units.length, w.stats[2]]], side: faces(FACES[s.id]), color: s.color, lang })}
      <section class="subject-block section-shell">
        <h2>${e(w.tryIt(c.name))}</h2>
        <p class="block-lede">${w.pick}</p>
        ${samples(lang === 'ar' ? s.qs.map(([q, o, a], i) => [q, o, a, c.why[i]]) : s.qs, lang === 'ar')}
      </section>
${topicLinks(s.id, w.free(c.name), w.freeText, null, lang)}
      <section class="subject-block section-shell">
        <h2>${e(w.topics(c.name))}</h2>
        <p class="block-lede">${w.topicsText}</p>
        ${unitGrid(units, lang)}
      </section>
      <section class="subject-block section-shell">
        <h2>${e(w.revise(c.name))}</h2>
        ${tipGrid(c.tips, lang)}
      </section>
${faq(w.faq(s, c.name), lang)}
      <section class="subject-block section-shell">
        <h2>${w.more}</h2>
        <div class="subject-grid">${related.map((x) => card(x, '', lang)).join('')}</div>
      </section>
${cta(s.soon ? w.soonStart : w.start(c.short), w.startText, lang)}`,
  });
}

// All fixed words of a topic page, one set per language.
const TOPIC = {
  en: {
    kicker: (name) => `${name} notes and questions`, jump: 'Go to the questions', read: 'Read the notes', notes: (name) => `${name} notes`, example: 'Worked example', mistakes: 'Common mistakes',
    questions: (name) => `${name} questions and answers`, pick: 'Pick an answer and see why it is right.', more: (subject) => `More ${subject} topics`, all: (subject) => `Practise all of ${subject}`,
    ctaTitle: (name) => `Get more ${name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())} practice in the app.`, ctaText: 'Short levels, instant explanations, and questions that come back before you forget.',
  },
  ar: {
    kicker: (name) => name.toUpperCase(), jump: 'اذهب إلى الأسئلة', read: 'اقرأ الملخص', notes: () => 'ما تحتاج إلى معرفته', example: 'مثال محلول', mistakes: 'أخطاء شائعة',
    questions: (name) => `أسئلة على ${name}`, pick: 'السؤال بالإنجليزية كما في الامتحان، والشرح بالعربية. اختر إجابة لترى السبب.', more: (subject) => `موضوعات أخرى في ${subject}`, all: (subject) => `تدرّب على كل ${subject}`,
    ctaTitle: () => 'تدريب أكثر على هذا الموضوع في التطبيق.', ctaText: 'مستويات قصيرة وشرح فوري وأسئلة تعود إليك قبل أن تنسى.',
  },
};
const topicBody = (t, s, lang = 'en') => {
  const w = TOPIC[lang], v = lang === 'ar' ? bidi : u, name = label(s, lang);
  return `      <article class="topic" style="--c:${s.color}">
      <header class="topic-hero section-shell">
        <div>
          <h1><span class="section-kicker">${e(w.kicker(name))}</span> ${tx(t.name, lang)}</h1>
          <p class="hero-lede">${tx(t.lede, lang)}</p>
          <p class="topic-jump"><a class="button button-primary" href="#questions">${w.jump}</a><a class="button button-quiet" href="#notes">${w.read}</a></p>
        </div>
        ${faces(FACES[t.subject])}
      </header>
      <section class="topic-part section-shell" id="notes">
        <h2>${tx(w.notes(t.name), lang)}</h2>${t.table ? `\n          ${tableHtml(t.table, lang)}` : ''}${t.figure ? `\n          <div class="topic-figure-card">${t.figure()}</div>` : ''}
        <dl class="topic-notes${t.notes.length % 2 ? ' is-odd' : ''}">${t.notes.map(([h, p]) => `<div><dt>${tx(h, lang)}</dt><dd>${v(p)}</dd></div>`).join('')}</dl>
      </section>
      <section class="topic-part section-shell">
        <h2>${w.example}</h2>
        <div class="topic-example"><p><strong>${v(t.example[0])}</strong></p><ol>${t.example[1].map((l) => `<li><span>${v(l)}</span></li>`).join('')}</ol></div>
      </section>
      <section class="topic-part section-shell">
        <h2>${w.mistakes}</h2>
        <ul class="topic-mistakes">${t.mistakes.map((m) => `<li>${v(m)}</li>`).join('')}</ul>
      </section>
    </article>
    <section class="subject-block topic-questions section-shell" id="questions">
      <h2>${tx(w.questions(t.name), lang)}</h2>
      <p class="block-lede">${w.pick}</p>
      ${samples(t.qs, lang === 'ar')}
    </section>
${topicLinks(t.subject, w.more(name), '', practice.find((x) => x.slug === t.slug), lang)}
    <section class="subject-block section-shell"><h2>${e(w.all(name))}</h2><div class="subject-grid">${card(s, '', lang)}</div></section>
${cta(w.ctaTitle(t.name), w.ctaText, lang).replace('/download/', `/download/?utm_source=website&utm_medium=topic&utm_campaign=${t.slug}`)}`;
};

// Free topic pages: /igcse/<subject>/<topic>/
for (const lang of ['en', 'ar']) for (const en of practice) {
  const s = igcse.find((x) => x.id === en.subject), url = to(topicUrl(en), lang), ar = arTopics[`${en.subject}/${en.slug}`];
  const t = lang === 'ar' ? { ...en, ...ar, qs: en.qs.map(([q, o, a], i) => [q, o, a, ar.why[i]]) } : en;
  add({
    url, title: t.title, desc: t.desc, lang,
    crumbs: [['IGCSE', to('/igcse/', lang)], [label(s, lang, 'short'), to(s.url, lang)], [t.name, url]],
    ld: [{ '@type': 'LearningResource', name: t.title, description: t.desc, url: SITE + url, inLanguage: lang, isAccessibleForFree: true, learningResourceType: 'Practice questions', educationalLevel: 'IGCSE', about: en.name, provider: { '@type': 'Organization', name: 'Kaizen', url: SITE + '/' } }],
    body: topicBody(t, s, lang),
  });
}

// Arabic hub pages
const byId = (id) => subjects.find((s) => s.id === id);
for (const a of arabic) {
  const links = (list) => `<div class="subject-grid">${list.map(([l, i, n, d]) => `<a class="subject-card" href="${l}" style="--c:${a.color}"><span class="subject-icon" aria-hidden="true">${i}</span><span class="subject-card-text"><strong>${e(n)}</strong><small>${e(d)}</small></span><span class="subject-go" aria-hidden="true">←</span></a>`).join('')}</div>`;
  const grades = () => `<div class="unit-grid grade-grid" lang="en" dir="ltr">${[1, 2, 3, 4, 5, 6].map((g) => `<article class="unit-card"><h3>Grade ${g}</h3>${['Math', 'Science', 'English'].map((s) => `<h4>${s}</h4><p>${topics[`primary-${g}-${s}`].map((x) => e(x.title)).join(' · ')}</p>`).join('')}</article>`).join('')}</div>`;
  const topicLists = (ids) => ids.map((id) => `<h3 class="topic-sub">${e(arSubjects[id].short)}</h3><ul class="topic-links">${practice.filter((t) => t.subject === id).map((t) => `<li><a href="${to(topicUrl(t), 'ar')}">${bidi(topicName(t, 'ar'))}</a></li>`).join('')}</ul>`).join('');
  const block = (b) => `      <section class="subject-block section-shell"${b.id ? ` id="${b.id}"` : ''}><h2>${e(b.h)}</h2>${b.note ? `<p class="block-lede">${e(b.note)}</p>` : ''}${b.tips ? tipGrid(b.tips, 'ar') : ''}${b.links ? links(b.links) : ''}${b.cards ? `<div class="subject-grid">${b.cards.map((id) => card(byId(id), '', 'ar')).join('')}</div>` : ''}${b.topics ? topicLists(b.topics) : ''}${b.units ? unitGrid(topics[b.units], 'ar') : ''}${b.grades ? grades() : ''}${b.qs ? samples(b.qs, true) : ''}</section>`;
  add({
    url: a.url, title: a.title, desc: a.desc, lang: 'ar', crumbs: [[a.crumb, a.url]],
    body: `${hero({ kicker: a.kicker, h1: a.h1, lede: a.lede, side: a.phone ? phone(...a.phone) : faces(a.faces), color: a.color, lang: 'ar' })}
${a.blocks.map(block).join('\n')}
${faq(a.faq, 'ar')}
${cta(a.cta[0], a.cta[1], 'ar')}`,
  });
}

// Arabic home, contact and collaborations, made from the English pages in dist
for (const p of Object.values(arHand)) {
  let h = fs.readFileSync(path.join(DIST, p.en, 'index.html'), 'utf8');
  const swap = (a, b) => { if (!h.includes(a)) throw new Error(`${p.en}: "${a}" is no longer in the English page. Update content/arabic-home.cjs.`); h = h.split(a).join(b); };
  const meta = (re, v) => { if (!re.test(h)) throw new Error(`${p.en}: ${re} not found`); h = h.replace(re, (m, a, b) => a + v + b); };
  for (const [a, b] of p.text) swap(a, b);
  h = h.replace(/<header class="site-header">[^]*?<\/header>/, () => header(p.url, 'ar', UI.ar.homeNav)).replace(/<footer class="site-footer[^]*?<\/footer>/, () => footer(p.url, 'ar'))
    .replace(/<link rel="alternate"[^>]*>\s*/g, '').replace(/((?:href|src)=")(?:\.\.\/)?assets\//g, '$1/assets/')
    .replace(/href="\.\.\/([^"]*)"/g, 'href="/$1"').replace(/href="(\/(?!ar\/|assets\/|\/)[^"]*)"/g, (m, l) => `href="${to(l, 'ar')}"`);
  swap('<html lang="en">', '<html lang="ar" dir="rtl">'); swap('Skip to content', UI.ar.skip); swap('family=Zen+Kaku+Gothic+New:wght@700;900', 'family=Zen+Kaku+Gothic+New:wght@700;900&family=Cairo:wght@400;600;700;800;900');
  meta(/(<title>)[^<]*(<\/title>)/, e(p.title)); meta(/(name="description" content=")[^"]*(")/, e(p.desc)); meta(/(og:title" content=")[^"]*(")/, e(p.title)); meta(/(og:description" content=")[^"]*(")/, e(p.desc)); meta(/(og:url" content=")[^"]*(")/, SITE + p.url);
  meta(/(<link rel="canonical" href=")[^"]*(" \/>)/, SITE + p.url); h = h.replace(/<link rel="canonical"[^>]*>/, (m) => m + alternates(p.url));
  if (p.en === '/') { h = h.replace(/<script src="\/assets\/trial\.js/, '<script src="/assets/trial-ar.js" defer></script>\n    $&'); swap('      <section class="h-end">', `${faq(p.faq, 'ar')}\n      <section class="h-end">`); }
  fs.mkdirSync(path.join(DIST, p.url), { recursive: true }); fs.writeFileSync(path.join(DIST, p.url, 'index.html'), h); pages.push(p.url);
}

// Shown by the host with status 404 for any address that does not exist. It must load no scripts:
// EdgeOne ignores a 404.html that has any and answers with the home page and status 200 instead.
fs.writeFileSync(path.join(DIST, '404.html'), shell({
  url: '/404.html', title: 'Page not found | Kaizen', desc: 'This page does not exist.', crumbs: [['Page not found', '/404.html']], noindex: true, plain: true,
  body: `      <section class="reset section-shell"><div>
        <h1>This page does not exist</h1>
        <p>The link may be old or mistyped. Try one of these instead.</p>
        <p lang="ar" dir="rtl" style="text-align:left">هذه الصفحة غير موجودة. جرّب أحد الروابط التالية.</p>
        <ul class="topic-links"><li><a href="/">Home</a></li><li><a href="/subjects/">All subjects</a></li><li><a href="/igcse/">IGCSE</a></li><li><a href="/download/">Get the app</a></li><li><a href="/ar/" lang="ar">العربية</a></li></ul>
      </div></section>`,
}));

add({
  url: '/igcse/', title: 'IGCSE Revision App: Topical Questions with Answers & Notes', desc: 'IGCSE revision by topic: free notes and questions with answers for Physics, Chemistry, Biology and Maths, plus Economics, Business, Accounting and CS in the app.',
  crumbs: [['IGCSE', '/igcse/']],
  body: `${hero({ kicker: 'IGCSE REVISION', h1: 'IGCSE questions by topic, for revision that fits in your day.', side: faces(['einstein', 'curie']), color: '#C73E26', lede: 'Choose a subject, read the short notes, answer topical questions, and see exactly which topics need more work.', stats: [['11,000+', 'practice questions'], [igcse.length, 'subjects'], [igcse.reduce((a, s) => a + s.levels, 0), 'short levels']] })}
      <section class="subject-block section-shell"><h2>Choose your IGCSE subject</h2><div class="subject-grid">${igcse.map((s) => card(s)).join('')}</div></section>
      <section class="subject-block section-shell"><h2>Free IGCSE notes and questions by topic</h2><p class="block-lede">Notes, a worked example and topical questions with answers. No sign-up.</p>${[...new Set(practice.map((t) => t.subject))].map((id) => `<h3 class="topic-sub">${e(igcse.find((s) => s.id === id).short)}</h3><ul class="topic-links">${practice.filter((t) => t.subject === id).map((t) => `<li><a href="${topicUrl(t)}">${e(t.name)}</a></li>`).join('')}</ul>`).join('')}</section>
      <section class="subject-block section-shell"><h2>How to revise for IGCSE: a simple plan</h2><div class="tip-grid">
        <article><span>1</span><h3>Find the gaps</h3><p>Take the Diagnostic Check on a topic before you study it. Spend your time where the marks are missing.</p></article>
        <article><span>2</span><h3>Learn, then answer</h3><p>Read the short cards, then practise straight away. Recalling an answer teaches you more than reading it again.</p></article>
        <article><span>3</span><h3>Come back to it</h3><p>Smart review returns old questions just as you start to forget. Add full past papers in the last weeks before the exam.</p></article></div></section>
${faq([
  ['Which IGCSE exam boards does Kaizen cover?', 'The science, business and computing courses follow Cambridge topics. The Maths course follows Pearson Edexcel International GCSE Mathematics A (4MA1), Higher tier.'],
  ['Does Kaizen have IGCSE past papers by topic?', 'No. Kaizen has its own topical questions, each with an answer and an explanation. Use them to fix one topic at a time, then practise full past papers from your exam board.'],
  ['When should I start IGCSE revision?', 'Earlier and smaller works better than late and long. One or two levels a day for a few months is easier to keep than whole weekends near the exam.'],
  ['Can I use Kaizen on Android and iPhone?', 'Yes. Kaizen is on the App Store and on Google Play.'],
])}
${cta('Pick a subject. Do one level.', 'Small steps, every day.')}`,
});

const live = bac.filter((s) => !s.soon);
add({
  url: '/egyptian-baccalaureate/', title: 'Egyptian Baccalaureate Subjects in English: 2nd Secondary', desc: 'Egyptian Baccalaureate (البكالوريا المصرية) subjects in English: 2nd secondary Physics and Business questions with answers, with Chemistry coming soon.',
  crumbs: [['Egyptian Baccalaureate', '/egyptian-baccalaureate/']],
  body: `${hero({ kicker: '2ND SECONDARY · ENGLISH', h1: 'Egyptian Baccalaureate subjects in English, one small step at a time.', side: faces(['alhaytham', 'ibnsina']), color: '#C73E26', lede: 'Physics and Business Administration for the second secondary year, split into short levels with questions and answers, calculations and written practice.', stats: [['1,850+', 'practice questions live'], [live.reduce((a, s) => a + s.levels, 0), 'short levels live'], [bac.length, 'subjects built']] })}
      <section class="subject-block section-shell"><p class="arabic-line" lang="ar" dir="rtl">البكالوريا المصرية: الصف الثاني الثانوي، الفيزياء وإدارة الأعمال باللغة الإنجليزية، والكيمياء قريبًا.</p></section>
      <section class="subject-block section-shell"><h2>Choose your subject</h2><div class="subject-grid">${bac.map((s) => card(s, s.short)).join('')}</div></section>
      ${bac.map((s) => `<section class="subject-block section-shell"><h2><a href="${s.url}">${e(s.short)}</a>${s.soon ? ' <span class="soon-tag">Coming soon</span>' : ''}</h2><p class="block-lede">${topics[s.id].length} units, ${s.levels} short levels and ${s.count} questions.</p><div class="unit-grid">${topics[s.id].map((u) => `<article class="unit-card"><h3>${e(u.title)}</h3><ul>${u.topics.map((t) => `<li>${e(t)}</li>`).join('')}</ul></article>`).join('')}</div></section>`).join('\n      ')}
${faq([
  ['Which school year is this for?', 'The courses are for the second secondary year of the Egyptian Baccalaureate, in English.'],
  ['Do the courses include written questions?', 'Yes. Besides multiple choice and calculations, you practise short written answers and get feedback on the points you covered.'],
  ['Are more subjects coming?', 'Yes. Chemistry is next, and more second secondary subjects are planned.'],
  ['Is this an official ministry app?', 'No. Kaizen is an independent study app and is not affiliated with the Ministry of Education.'],
])}
${cta('Start with one level today.', 'Small steps, every day.')}`,
});

const G = [1, 2, 3, 4, 5, 6];
add({
  url: '/primary-school/', title: 'Grade 1 to 6 Math, Science & English Questions for Kids', desc: 'Math, Science and English questions with answers for Grade 1, 2, 3, 4, 5 and 6: short lessons, friendly quizzes and progress parents can follow.',
  crumbs: [['Subjects', '/subjects/'], ['Primary school', '/primary-school/']],
  body: `${hero({ kicker: 'PRIMARY SCHOOL', h1: 'Math, Science and English questions for Grades 1 to 6.', side: faces(['skye', 'ace']), color: '#C77B2B', lede: 'Short, friendly levels that children can finish in minutes. Parents can see how their child is doing.', stats: [['3,300+', 'practice questions'], [6, 'grades'], [3, 'subjects']] })}
      <section class="subject-block section-shell"><h2>What each grade covers</h2><div class="unit-grid grade-grid">${G.map((g) => `<article class="unit-card"><h3>Grade ${g}</h3>${['Math', 'Science', 'English'].map((s) => `<h4>${s}</h4><p>${topics[`primary-${g}-${s}`].map((u) => e(u.title)).join(' · ')}</p>`).join('')}</article>`).join('')}</div></section>
      <section class="subject-block section-shell"><h2>Helping your child practise</h2><div class="tip-grid">
        <article><span>1</span><h3>Keep it short</h3><p>One level is enough for a day. Stop while it is still fun.</p></article>
        <article><span>2</span><h3>Praise the effort</h3><p>Wrong answers come back later. Treat them as a second chance, not a failure.</p></article>
        <article><span>3</span><h3>Check in weekly</h3><p>Look at progress together once a week and choose the next topic.</p></article></div></section>
${faq([
  ['What ages is this for?', 'Grades 1 to 6, roughly ages 6 to 12. Choose the grade that matches what your child can do now.'],
  ['Does it follow one school curriculum?', 'No. Schools differ, so the courses cover the core skills most primary schools teach in each grade.'],
])}
${cta('Five minutes. One small win.', 'Start with the grade that feels comfortable.')}`,
});

add({
  url: '/study-app/', title: 'AI Study App & Quiz App for Students: Free to Download', desc: 'AI study app for students on iPhone and Android: short lessons, quizzes, smart review and an AI tutor for IGCSE, SAT, school and university. Free to download.',
  crumbs: [['AI study app', '/study-app/']],
  body: `${hero({ kicker: 'AI STUDY APP', h1: 'An AI study app that teaches, tests and reminds you what you forgot.', side: phone('tutor', 'The AI tutor in the Kaizen app, ready to explain the question on screen'), color: '#2D4A78', lede: 'Kaizen is a study app and quiz app for students, built on small steps. Learn one idea, practise it, get help from the AI tutor when you are stuck, and see your progress topic by topic.' })}
      <section class="subject-block section-shell"><h2>What the app does</h2><div class="tip-grid feature-grid">
        <article><span>💬</span><h3>AI tutor in the lesson</h3><p>Ask about the question on your screen. The tutor already knows what you are working on, so you do not have to type it out.</p></article>
        <article><span>🃏</span><h3>Short lessons first</h3><p>A few small cards teach the idea before you are asked about it.</p></article>
        <article><span>🔁</span><h3>Smart review</h3><p>Questions come back when you are about to forget them, so what you learn stays with you.</p></article>
        <article><span>🩺</span><h3>Diagnostic Check</h3><p>Test yourself on a topic and see what you already know before you spend time on it.</p></article>
        <article><span>📊</span><h3>Progress reports</h3><p>Accuracy for each topic shows where to study next.</p></article>
        <article><span>🔔</span><h3>Ding Mode</h3><p>A buzz-in quiz to play with friends. Teachers can run live quizzes with a class.</p></article></div></section>
      <section class="subject-block section-shell"><h2>What you can study</h2><div class="subject-grid">${[...igcse, ...live, as, sat].map((s) => card(s)).join('')}</div><p class="block-lede more-line">Also in the app: <a href="/primary-school/">primary school Math, Science and English</a>, university topics and general knowledge.</p></section>
      <section class="subject-block section-shell"><h2>How to choose the best study app for you</h2><div class="tip-grid">
        <article><span>1</span><h3>It should make you answer</h3><p>Reading feels productive, but recalling is what builds memory. Look for an app that asks you questions early.</p></article>
        <article><span>2</span><h3>It should match your exam</h3><p>A general quiz app will not follow your course. Check that the topics are the ones you will be tested on.</p></article>
        <article><span>3</span><h3>AI should explain, not do it for you</h3><p>Use an AI tutor to understand a mistake. If it only hands you answers, you will miss them in the exam.</p></article></div></section>
${faq([
  ['Is Kaizen free?', 'It is free to download on iPhone and Android.'],
  ['Can the AI tutor be wrong?', 'Yes, any AI can make mistakes. The lesson answers and explanations are written in advance, so check those and your teacher if something looks odd.'],
  ['Who is Kaizen for?', 'IGCSE, Egyptian Baccalaureate, AS Level Physics and SAT students, primary school children, and anyone who likes learning in small steps.'],
])}
${cta('Try one level today.', 'Small steps, every day. That is kaizen.')}`,
});

add({
  url: '/subjects/', title: 'Questions by Subject: IGCSE, AS Level, SAT & Primary', desc: 'Practice questions with answers by subject: IGCSE, AS Level Physics, Digital SAT, Egyptian Baccalaureate, primary school and more in the Kaizen app.',
  crumbs: [['Subjects', '/subjects/']],
  body: `${hero({ kicker: 'ALL SUBJECTS', h1: 'Choose what to learn next.', side: phone('subjects', 'IGCSE subjects in the Kaizen app, each with its own character'), color: '#3F7A52', lede: 'Every course is split into short levels, so there is always a next step you can finish today.' })}
      <section class="subject-block section-shell"><h2><a href="/igcse/">IGCSE</a></h2><div class="subject-grid">${igcse.map((s) => card(s)).join('')}</div></section>
      <section class="subject-block section-shell"><h2><a href="/egyptian-baccalaureate/">Egyptian Baccalaureate</a></h2><div class="subject-grid">${bac.map((s) => card(s, s.short)).join('')}</div></section>
      <section class="subject-block section-shell"><h2>AS Level and SAT</h2><div class="subject-grid">${card(as)}${card(sat)}</div></section>
      <section class="subject-block section-shell"><h2>Primary school</h2><div class="subject-grid"><a class="subject-card" href="/primary-school/" style="--c:#C77B2B"><span class="subject-icon" aria-hidden="true">🌱</span><span class="subject-card-text"><strong>Grades 1 to 6</strong><small>Math, Science and English</small></span><span class="subject-go" aria-hidden="true">→</span></a></div></section>
      <section class="subject-block section-shell" id="more"><h2>Also in the app</h2><div class="unit-grid">
        <article class="unit-card"><h3>University</h3><ul><li>Introduction to Mechanical Engineering</li><li>Mechanics</li><li>Microcontrollers</li><li>Periodontology</li><li>Basic Removable Prosthesis</li></ul></article>
        <article class="unit-card"><h3>General knowledge</h3><ul><li>Countries and Capitals</li><li>Human Body</li><li>Animal Kingdom</li><li>Music Theory</li><li>Aircraft</li><li>Car Systems</li><li>Farming</li><li>Trivia</li></ul></article></div></section>
${cta('Pick one. Start small.', 'You can switch subjects whenever you like.')}`,
});

// Policy text is copied unchanged from public/privacy.html in the main kaizen repo.
add({
  url: '/privacy/', title: 'Kaizen Privacy Policy', desc: 'How the Kaizen app collects, uses, protects and deletes your data, including advertising, children and your rights.',
  crumbs: [['Privacy policy', '/privacy/']],
  body: `      <article class="legal section-shell">\n${fs.readFileSync(path.join(__dirname, '../content/privacy.html'), 'utf8')}      </article>`,
});

// Opened from the "forgot password" email; kept out of search and the sitemap.
add({
  url: '/reset-password/', title: 'Choose a new Kaizen password', desc: 'Set a new password for your Kaizen account.',
  crumbs: [['New password', '/reset-password/']], noindex: true, script: '/assets/reset-password.js',
  body: `      <section class="reset section-shell">
        <div data-step="form" hidden>
          <h1>Choose a new password</h1>
          <form class="reset-form" data-reset-form>
            <label>New password<input type="password" name="password" autocomplete="new-password" minlength="6" required /></label>
            <label>Repeat it<input type="password" name="repeat" autocomplete="new-password" minlength="6" required /></label>
            <p class="reset-error" data-reset-error role="alert"></p>
            <button class="button button-primary" type="submit">Save new password</button>
          </form>
        </div>
        <div data-step="done" role="status" hidden>
          <h1>Password changed</h1>
          <p>Open the Kaizen app and sign in with your new password.</p>
        </div>
        <div data-step="expired" hidden>
          <h1>This link no longer works</h1>
          <p>Reset links work once and only for a short time. Open the Kaizen app, tap “Forgot password?” and use the newest email.</p>
        </div>
        <noscript><p>Please turn on JavaScript to choose a new password.</p></noscript>
      </section>`,
});

// The host lets browsers keep some styles for a year, so each link carries a stamp that changes with the file.
const stamp = (f) => require('crypto').createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
// Free, cookie-free visitor counter (Cloudflare Web Analytics). Not on the password page, the class page or the
// not-found page: the host answers 200 instead of 404 when that page loads a script.
const COUNTER = `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "1d42b6ab0bb34962811d56f12f501d43"}'></script>`;
const NOT_COUNTED = ['404.html', 'reset-password/index.html'];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { if (f.name !== 'class') walk(p); continue; } // class/ is built elsewhere and already has stamped names
    if (!f.name.endsWith('.html')) continue;
    const html = fs.readFileSync(p, 'utf8');
    let next = html.replace(/((?:href|src)=")((?:\.\.\/|\/)?assets\/[\w./-]+\.(?:css|js))(?:\?v=\w+)?"/g, (m, attr, u) => `${attr}${u}?v=${stamp(path.join(DIST, u.replace(/^(\.\.)?\//, '')))}"`);
    if (!NOT_COUNTED.includes(path.relative(DIST, p)) && !next.includes(COUNTER)) next = next.replace('</body>', () => `  ${COUNTER}\n  </body>`);
    if (next !== html) fs.writeFileSync(p, next);
  }
})(DIST);

const all = ['/', ...['/study-app/', '/subjects/', '/igcse/'], ...pages.filter((p) => !['/study-app/', '/subjects/', '/igcse/'].includes(p)), '/collaborations/', '/contact/'];
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(all.length, 'pages in sitemap');
