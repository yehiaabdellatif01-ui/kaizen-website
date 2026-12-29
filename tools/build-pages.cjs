// Builds the subject pages, sitemap and subjects.css into dist/.
//   node tools/build-pages.cjs
const fs = require('fs'), path = require('path');
const { subjects } = require('../content/pages.cjs');
const topics = require('../content/topics.json');
const practice = [...require('../content/practice-science.cjs'), ...require('../content/practice-maths.cjs')];
const arabic = require('../content/arabic.cjs');
const DIST = path.join(__dirname, '../dist'), SITE = 'https://thekaizenapp.com';
const IOS = 'https://apps.apple.com/us/app/kaizen-learning-with-a-twist/id6792099629';
const PLAY = 'https://play.google.com/store/apps/details?id=com.kaizen.igcse';
const twin = Object.fromEntries(arabic.flatMap((a) => [[a.url, a], [a.en, a]])); // pages that exist in both languages
const today = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10);
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
    nav: [['/ar/igcse/', 'IGCSE'], ['/ar/egyptian-baccalaureate/', 'البكالوريا المصرية'], ['/ar/sat/', 'SAT']],
    foot: [['/ar/', 'الرئيسية'], ['/ar/igcse/', 'IGCSE'], ['/ar/egyptian-baccalaureate/', 'البكالوريا المصرية'], ['/ar/sat/', 'SAT'], ['/contact/', 'تواصل معنا'], ['/privacy/', 'الخصوصية']],
    legal: 'كايزن. جميع الحقوق محفوظة. IGCSE وSAT علامتان تجاريتان لأصحابهما، ولا علاقة لهم بكايزن ولا يرعونه.' },
};

function shell({ url, title, desc, crumbs, body, ld = [], noindex, script, plain, lang = 'en' }) {
  const ui = UI[lang], pair = twin[url], other = pair && (lang === 'ar' ? pair.en : pair.url);
  const here = (u) => (u === url || (u === '/igcse/' && url.startsWith('/igcse/')) ? ' aria-current="page"' : '');
  const trail = url === '/ar/' ? [[ui.home, ui.root]] : [[ui.home, ui.root], ...crumbs];
  const graph = [{ '@type': 'BreadcrumbList', itemListElement: trail.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) }, ...ld];
  return `<!doctype html>
<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#F6F1E6" />
    <title>${e(title)}</title>
    <meta name="description" content="${e(desc)}" />
    ${noindex ? '<meta name="robots" content="noindex" />\n    <meta name="referrer" content="no-referrer" />' : `<link rel="canonical" href="${SITE}${url}" />`}${pair ? `
    <link rel="alternate" hreflang="en" href="${SITE}${pair.en}" />
    <link rel="alternate" hreflang="ar" href="${SITE}${pair.url}" />
    <link rel="alternate" hreflang="x-default" href="${SITE}${pair.en}" />` : ''}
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
    <header class="site-header">
      <a class="brand" href="${ui.root}" aria-label="Kaizen"><span class="brand-mark" aria-hidden="true">K</span><span class="brand-name">Kaizen</span></a>
${plain ? '' : `      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav"><span></span><span></span><span></span><span class="sr-only">${ui.menu}</span></button>
`}      <nav class="main-nav" id="main-nav" aria-label="Main navigation">
        ${ui.nav.map(([u, n]) => `<a href="${u}"${here(u)}>${n}</a>`).join('\n        ')}
        ${other ? `<a href="${other}" lang="${lang === 'ar' ? 'en' : 'ar'}" hreflang="${lang === 'ar' ? 'en' : 'ar'}">${lang === 'ar' ? 'English' : 'العربية'}</a>\n        ` : ''}<a class="button button-primary nav-get" href="/download/">${ui.get}</a>${plain ? '' : `
        <button class="theme-toggle" type="button" aria-label="Switch to dark theme"><span class="theme-icon" aria-hidden="true">◐</span></button>`}
      </nav>
    </header>
    <main id="main" class="subject-main">
      <nav class="crumbs section-shell" aria-label="Breadcrumb">${trail.map(([n, u], i) => (i === trail.length - 1 ? `<span aria-current="page">${e(n)}</span>` : `<a href="${u}">${e(n)}</a>`)).join('<i aria-hidden="true">/</i>')}</nav>
${body}
    </main>
    <footer class="site-footer section-shell">
      <a class="brand" href="${ui.root}"><span class="brand-mark" aria-hidden="true">K</span><span class="brand-name">Kaizen</span></a>
      <p>${ui.motto}</p>
      <nav aria-label="Footer navigation">${ui.foot.map(([u, n]) => `<a href="${u}">${n}</a>`).join('')}${lang === 'ar' ? '<a href="/" lang="en" hreflang="en">English</a>' : '<a href="/ar/" lang="ar" hreflang="ar">العربية</a>'}</nav>
      <small>© <span data-year>${plain ? today.slice(0, 4) : ''}</span> ${ui.legal}</small>
    </footer>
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
const hero = ({ kicker, h1, lede, stats, side, color }) => `      <section class="subject-hero section-shell${side ? ' has-side' : ''}"${color ? ` style="--c:${color}"` : ''}>
        ${side || ''}
        <span class="section-kicker">${e(kicker)}</span>
        <h1>${e(h1)}</h1>
        <p class="hero-lede">${e(lede)}</p>
        ${badges()}
        ${stats ? `<dl class="subject-stats">${stats.map(([n, l]) => `<div><dt>${e(l)}</dt><dd>${e(n)}</dd></div>`).join('')}</dl>` : ''}
      </section>`;
// Arabic pages keep the question in English (the exam language) and explain it in Arabic.
const samples = (qs, ar) => `<ol class="sample-list" data-samples${ar ? ' dir="ltr"' : ''}>${qs.map(([q, o, a, x]) => `<li data-answer="${a}"><h3${ar ? ' lang="en"' : ''}>${e(q)}</h3><ul${ar ? ' lang="en"' : ''}>${o.map((t, i) => `<li><b>${'ABCD'[i]}</b> ${e(t)}</li>`).join('')}</ul><details${ar ? ' dir="rtl"' : ''}><summary>${ar ? 'اعرض الإجابة' : 'Show the answer'}</summary><p><strong${ar ? ' dir="ltr" lang="en"' : ''}>${'ABCD'[a]}. ${e(o[a])}</strong><br />${e(x)}</p></details></li>`).join('')}</ol>`;
const cta = (h, p) => `      <section class="closing-cta section-shell">
        <div><span class="section-kicker">START TODAY</span><h2>${e(h)}</h2><p>${e(p)}</p></div>
        <a class="button button-light" href="/download/">Get Kaizen <span aria-hidden="true">↗</span></a>
        <span class="cta-kanji" aria-hidden="true">改善</span>
      </section>`;
const card = (s, small) => `<a class="subject-card" href="${s.url}" style="--c:${s.color}"><span class="subject-icon" aria-hidden="true">${s.icon}</span><span class="subject-card-text"><strong>${e(small || s.name)}</strong><small>${s.soon ? 'Coming soon · ' : ''}${s.count} questions · ${s.levels} levels</small></span><span class="subject-go" aria-hidden="true">→</span></a>`;
const faq = (items) => `      <section class="subject-block section-shell">
        <h2>Common questions</h2>
        <div class="faq">${items.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('')}</div>
      </section>`;

const topicUrl = (t) => `/igcse/${t.subject}/${t.slug}/`;
const topicLinks = (id, h, p, not) => {
  const list = practice.filter((t) => t.subject === id && t !== not);
  return list.length ? `      <section class="subject-block section-shell">
        <h2>${e(h)}</h2>${p ? `\n        <p class="block-lede">${e(p)}</p>` : ''}
        <ul class="topic-links">${list.map((t) => `<li><a href="${topicUrl(t)}">${e(t.name)}</a></li>`).join('')}</ul>
      </section>` : '';
};
const tableHtml = (t) => `<div class="table-scroll"><table class="topic-table"><thead><tr>${t.head.map((c) => `<th scope="col">${e(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${e(c)}</td>` : `<th scope="row">${e(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;

const pages = [];
const add = (p) => { if (!p.noindex) pages.push(p.url); const d = path.join(DIST, p.url); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), shell(p)); };

for (const s of subjects) {
  const isI = igcse.includes(s), isB = bac.includes(s), units = topics[s.id];
  const related = isB ? [...bac.filter((x) => x !== s), ...igcse.filter((x) => ['physics', 'chemistry', 'business', 'maths'].includes(x.id))] : isI ? igcse.filter((x) => x !== s).slice(0, 8) : [as, sat, ...igcse].filter((x) => x !== s).slice(0, 6);
  add({
    url: s.url, title: s.title, desc: s.desc,
    crumbs: isB ? [['Egyptian Baccalaureate', '/egyptian-baccalaureate/'], [s.short, s.url]] : isI ? [['IGCSE', '/igcse/'], [s.short, s.url]] : [['Subjects', '/subjects/'], [s.short, s.url]],
    ld: [{ '@type': 'Course', name: `${s.name} practice`, description: s.desc, url: SITE + s.url, inLanguage: 'en', provider: { '@type': 'Organization', name: 'Kaizen', url: SITE + '/' } }],
    body: `${hero({ kicker: s.soon ? 'COMING SOON' : isB ? '2ND SECONDARY · ENGLISH' : isI ? 'IGCSE REVISION' : 'EXAM PRACTICE', h1: `${s.name} practice, one step at a time.`, lede: s.lede, stats: [[s.count, 'practice questions'], [s.levels, 'short levels'], [units.length, 'units']], side: faces(FACES[s.id]), color: s.color })}
      <section class="subject-block section-shell">
        <h2>Try these ${e(s.name)} questions</h2>
        <p class="block-lede">Pick an answer and see why it is right.</p>
        ${samples(s.qs)}
      </section>
${topicLinks(s.id, `Free ${s.name} questions by topic`, 'Notes, a worked example and questions with answers. No sign-up.')}
      <section class="subject-block section-shell">
        <h2>${e(s.name)} topics in Kaizen</h2>
        <p class="block-lede">Each topic is a short level: learn the idea, practise it, then try harder questions.</p>
        <div class="unit-grid">${units.map((u) => `<article class="unit-card"><h3>${e(u.title)}</h3><ul>${u.topics.filter((t) => t.toLowerCase() !== u.title.toLowerCase() || u.topics.length > 1).map((t) => `<li>${e(t)}</li>`).join('')}</ul></article>`).join('').replace(/<ul><\/ul>/g, '')}</div>
      </section>
      <section class="subject-block section-shell">
        <h2>How to revise ${e(s.name)}</h2>
        <div class="tip-grid">${s.tips.map(([h, p], i) => `<article><span>${i + 1}</span><h3>${e(h)}</h3><p>${e(p)}</p></article>`).join('')}</div>
      </section>
${faq([
  ...(s.soon ? [['When will it be in the app?', 'The course is written and is being prepared for release. Physics and Business Administration are already in the app.']] : []),
  [`Is Kaizen free for ${s.name}?`, 'Kaizen is free to download on iPhone and Android, and you can start learning right away.'],
  ['What happens when I get a question wrong?', 'You see a short explanation at once, and the question comes back later so you can fix it. You can also ask the AI tutor about the question on your screen.'],
  ['Does Kaizen replace my school or textbook?', 'No. It is practice. Use it next to your lessons and past papers to find weak topics and keep them fresh.'],
])}
      <section class="subject-block section-shell">
        <h2>More subjects</h2>
        <div class="subject-grid">${related.map((x) => card(x)).join('')}</div>
      </section>
${cta(s.soon ? 'Start with Physics or Business today.' : `Start ${s.short} with one small level.`, 'A few minutes a day is enough to keep moving.')}`,
  });
}

// All fixed words of a topic page, one set per language.
const TOPIC = {
  en: {
    jump: 'Go to the questions', read: 'Read the notes', notes: 'What you need to know', example: 'Worked example', mistakes: 'Common mistakes',
    questions: (name) => `${name} questions`, pick: 'Pick an answer and see why it is right.', more: (subject) => `More ${subject} topics`, all: (subject) => `Practise all of ${subject}`,
    ctaTitle: (name) => `Get more ${name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())} practice in the app.`, ctaText: 'Short levels, instant explanations, and questions that come back before you forget.',
  },
};
const topicBody = (t, s, lang = 'en') => {
  const w = TOPIC[lang];
  return `      <article class="topic" style="--c:${s.color}">
      <header class="topic-hero section-shell">
        <div>
          <span class="section-kicker">${e(s.name.toUpperCase())}</span>
          <h1>${e(t.name)}</h1>
          <p class="hero-lede">${e(t.lede)}</p>
          <p class="topic-jump"><a class="button button-primary" href="#questions">${w.jump}</a><a class="button button-quiet" href="#notes">${w.read}</a></p>
        </div>
        ${faces(FACES[t.subject])}
      </header>
      <section class="topic-part section-shell" id="notes">
        <h2>${w.notes}</h2>${t.table ? `\n          ${tableHtml(t.table)}` : ''}${t.figure ? `\n          <div class="topic-figure-card">${t.figure()}</div>` : ''}
        <dl class="topic-notes${t.notes.length % 2 ? ' is-odd' : ''}">${t.notes.map(([h, p]) => `<div><dt>${e(h)}</dt><dd>${u(p)}</dd></div>`).join('')}</dl>
      </section>
      <section class="topic-part section-shell">
        <h2>${w.example}</h2>
        <div class="topic-example"><p><strong>${u(t.example[0])}</strong></p><ol>${t.example[1].map((l) => `<li><span>${u(l)}</span></li>`).join('')}</ol></div>
      </section>
      <section class="topic-part section-shell">
        <h2>${w.mistakes}</h2>
        <ul class="topic-mistakes">${t.mistakes.map((m) => `<li>${u(m)}</li>`).join('')}</ul>
      </section>
    </article>
    <section class="subject-block topic-questions section-shell" id="questions">
      <h2>${e(w.questions(t.name))}</h2>
      <p class="block-lede">${w.pick}</p>
      ${samples(t.qs, lang === 'ar')}
    </section>
${topicLinks(t.subject, w.more(s.name), '', t)}
    <section class="subject-block section-shell"><h2>${e(w.all(s.name))}</h2><div class="subject-grid">${card(s)}</div></section>
${cta(w.ctaTitle(t.name), w.ctaText).replace('/download/', `/download/?utm_source=website&utm_medium=topic&utm_campaign=${t.slug}`)}`;
};

// Free topic pages: /igcse/<subject>/<topic>/
for (const t of practice) {
  const s = igcse.find((x) => x.id === t.subject), url = topicUrl(t);
  add({
    url, title: t.title, desc: t.desc,
    crumbs: [['IGCSE', '/igcse/'], [s.short, s.url], [t.name, url]],
    ld: [{ '@type': 'LearningResource', name: t.title, description: t.desc, url: SITE + url, inLanguage: 'en', isAccessibleForFree: true, learningResourceType: 'Practice questions', educationalLevel: 'IGCSE', about: t.name, provider: { '@type': 'Organization', name: 'Kaizen', url: SITE + '/' } }],
    body: topicBody(t, s),
  });
}

// Arabic pages
for (const a of arabic) {
  const block = (b) => `      <section class="subject-block section-shell"><h2>${e(b.h)}</h2>${b.note ? `<p class="block-lede">${e(b.note)}</p>` : ''}${b.tips ? `<div class="tip-grid">${b.tips.map(([h, p], i) => `<article><span>${i + 1}</span><h3>${e(h)}</h3><p>${e(p)}</p></article>`).join('')}</div>` : ''}${b.links ? `<div class="subject-grid">${b.links.map(([u, i, n, d]) => `<a class="subject-card" href="${u}" style="--c:${a.color}"><span class="subject-icon" aria-hidden="true">${i}</span><span class="subject-card-text"><strong>${e(n)}</strong><small>${e(d)}</small></span><span class="subject-go" aria-hidden="true">←</span></a>`).join('')}</div>` : ''}${b.qs ? samples(b.qs, true) : ''}</section>`;
  add({
    url: a.url, title: a.title, desc: a.desc, lang: 'ar', crumbs: [[a.crumb, a.url]],
    body: `${hero({ kicker: a.kicker, h1: a.h1, lede: a.lede, side: faces(a.faces), color: a.color })}
${a.blocks.map(block).join('\n')}
${faq(a.faq).replace('Common questions', 'أسئلة شائعة')}
${cta(a.cta[0], a.cta[1]).replace('START TODAY', 'ابدأ اليوم').replace('Get Kaizen', 'حمّل كايزن').replace('↗', '↖')}`,
  });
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
  url: '/igcse/', title: 'IGCSE Revision App: Practice Questions by Subject', desc: 'IGCSE revision in small steps: Physics, Chemistry, Biology, Maths, Economics, Business, Accounting and Computer Science practice with an AI tutor.',
  crumbs: [['IGCSE', '/igcse/']],
  body: `${hero({ kicker: 'IGCSE REVISION', h1: 'IGCSE revision that fits in your day.', side: faces(['einstein', 'curie']), color: '#C73E26', lede: 'Choose a subject, learn one idea, answer a few questions, and see exactly which topics need more work.', stats: [['11,000+', 'practice questions'], [igcse.length, 'subjects'], [igcse.reduce((a, s) => a + s.levels, 0), 'short levels']] })}
      <section class="subject-block section-shell"><h2>Choose your IGCSE subject</h2><div class="subject-grid">${igcse.map((s) => card(s)).join('')}</div></section>
      <section class="subject-block section-shell"><h2>Free questions by topic</h2><p class="block-lede">Notes, a worked example and questions with answers. No sign-up.</p>${[...new Set(practice.map((t) => t.subject))].map((id) => `<h3 class="topic-sub">${e(igcse.find((s) => s.id === id).short)}</h3><ul class="topic-links">${practice.filter((t) => t.subject === id).map((t) => `<li><a href="${topicUrl(t)}">${e(t.name)}</a></li>`).join('')}</ul>`).join('')}</section>
      <section class="subject-block section-shell"><h2>A simple IGCSE revision plan</h2><div class="tip-grid">
        <article><span>1</span><h3>Find the gaps</h3><p>Take the Diagnostic Check on a topic before you study it. Spend your time where the marks are missing.</p></article>
        <article><span>2</span><h3>Learn, then answer</h3><p>Read the short cards, then practise straight away. Recalling an answer teaches you more than reading it again.</p></article>
        <article><span>3</span><h3>Come back to it</h3><p>Smart review returns old questions just as you start to forget. Add full past papers in the last weeks before the exam.</p></article></div></section>
${faq([
  ['Which IGCSE exam boards does Kaizen cover?', 'The science, business and computing courses follow Cambridge topics. The Maths course follows Pearson Edexcel International GCSE Mathematics A (4MA1), Higher tier.'],
  ['When should I start IGCSE revision?', 'Earlier and smaller works better than late and long. One or two levels a day for a few months is easier to keep than whole weekends near the exam.'],
  ['Can I use Kaizen on Android and iPhone?', 'Yes. Kaizen is on the App Store and on Google Play.'],
])}
${cta('Pick a subject. Do one level.', 'Small steps, every day.')}`,
});

const live = bac.filter((s) => !s.soon);
add({
  url: '/egyptian-baccalaureate/', title: 'Egyptian Baccalaureate Study App – 2nd Secondary, English', desc: 'Study the Egyptian Baccalaureate (البكالوريا المصرية) in English: second secondary Physics and Business Administration, with Chemistry coming soon.',
  crumbs: [['Egyptian Baccalaureate', '/egyptian-baccalaureate/']],
  body: `${hero({ kicker: '2ND SECONDARY · ENGLISH', h1: 'Egyptian Baccalaureate, one small step at a time.', side: faces(['alhaytham', 'ibnsina']), color: '#C73E26', lede: 'Second secondary subjects in English, split into short levels with practice, calculations and written answers.', stats: [['1,850+', 'practice questions live'], [live.reduce((a, s) => a + s.levels, 0), 'short levels live'], [bac.length, 'subjects built']] })}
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
  url: '/primary-school/', title: 'Primary School Math, Science & English Practice', desc: 'Friendly practice for Grades 1 to 6 in Math, Science and English: short lessons, simple questions and progress parents can follow.',
  crumbs: [['Subjects', '/subjects/'], ['Primary school', '/primary-school/']],
  body: `${hero({ kicker: 'GRADES 1 TO 6', h1: 'Math, Science and English for primary school.', side: faces(['skye', 'ace']), color: '#C77B2B', lede: 'Short, friendly levels that children can finish in minutes. Parents can see how their child is doing.', stats: [['3,300+', 'practice questions'], [6, 'grades'], [3, 'subjects']] })}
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
  url: '/study-app/', title: 'AI Study App for Students: Lessons, Quizzes & Tutor', desc: 'Kaizen is an AI study app for iPhone and Android with short lessons, quizzes, smart review and an AI tutor for IGCSE, SAT, school and university.',
  crumbs: [['AI study app', '/study-app/']],
  body: `${hero({ kicker: 'AI STUDY APP', h1: 'A study app that teaches, tests and reminds you what you forgot.', side: phone('tutor', 'The AI tutor in the Kaizen app, ready to explain the question on screen'), color: '#2D4A78', lede: 'Kaizen is an education app built on small steps. Learn one idea, practise it, get help from the AI tutor when you are stuck, and see your progress topic by topic.' })}
      <section class="subject-block section-shell"><h2>What the app does</h2><div class="tip-grid feature-grid">
        <article><span>💬</span><h3>AI tutor in the lesson</h3><p>Ask about the question on your screen. The tutor already knows what you are working on, so you do not have to type it out.</p></article>
        <article><span>🃏</span><h3>Short lessons first</h3><p>A few small cards teach the idea before you are asked about it.</p></article>
        <article><span>🔁</span><h3>Smart review</h3><p>Questions come back when you are about to forget them, so what you learn stays with you.</p></article>
        <article><span>🩺</span><h3>Diagnostic Check</h3><p>Test yourself on a topic and see what you already know before you spend time on it.</p></article>
        <article><span>📊</span><h3>Progress reports</h3><p>Accuracy for each topic shows where to study next.</p></article>
        <article><span>🔔</span><h3>Ding Mode</h3><p>A buzz-in quiz to play with friends. Teachers can run live quizzes with a class.</p></article></div></section>
      <section class="subject-block section-shell"><h2>What you can study</h2><div class="subject-grid">${[...igcse, ...live, as, sat].map((s) => card(s)).join('')}</div><p class="block-lede more-line">Also in the app: <a href="/primary-school/">primary school Math, Science and English</a>, university topics and general knowledge.</p></section>
      <section class="subject-block section-shell"><h2>How to choose a study app</h2><div class="tip-grid">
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
  url: '/subjects/', title: 'All Subjects: IGCSE, SAT, AS Level & Primary School', desc: 'Every subject you can study in the Kaizen app: IGCSE, Egyptian Baccalaureate, AS Level Physics, Digital SAT, primary school and more.',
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
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { if (f.name !== 'class') walk(p); continue; } // class/ is built elsewhere and already has stamped names
    if (!f.name.endsWith('.html')) continue;
    const html = fs.readFileSync(p, 'utf8');
    const next = html.replace(/((?:href|src)=")((?:\.\.\/|\/)?assets\/[\w./-]+\.(?:css|js))(?:\?v=\w+)?"/g, (m, attr, u) => `${attr}${u}?v=${stamp(path.join(DIST, u.replace(/^(\.\.)?\//, '')))}"`);
    if (next !== html) fs.writeFileSync(p, next);
  }
})(DIST);

const all = ['/', ...['/study-app/', '/subjects/', '/igcse/'], ...pages.filter((p) => !['/study-app/', '/subjects/', '/igcse/'].includes(p)), '/collaborations/', '/contact/'];
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(all.length, 'pages in sitemap');
