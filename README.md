# Kaizen Website

An introductory website for Kaizen, built as a fast static site with the same visual identity as the app.

## Local preview

```bash
python3 -m http.server 4173 --directory dist
```

Then open `http://localhost:4173`.

## EdgeOne Pages

Connect this repository and use `dist` as the output directory. No build command is required.

## Pages built from data

`node tools/build-pages.cjs` writes the subject, topic, Arabic and 404 pages plus the sitemap into `dist/`. Do not edit those files by hand. Then run `node tools/check-pages.cjs`.

- Subjects: `content/pages.cjs`
- Free topic pages: `content/practice-science.cjs`, `content/practice-maths.cjs` (original questions only, never exam-board text)

### Arabic

Every English page except privacy, reset-password and class has an Arabic twin at `/ar` + the same address, joined by hreflang links and the switch in the header. When you change an English page, change its twin too; the build or the checker stops if they no longer match.

- `content/arabic-home.cjs`: home, contact and collaborations. Pairs of English and Arabic text, applied to the English page in `dist/`
- `content/arabic.cjs`: IGCSE, Egyptian Baccalaureate, SAT, study app, all subjects, primary school
- `content/arabic-subjects.cjs`: subject pages. `why` follows the order of `qs` in `content/pages.cjs`
- `content/arabic-topics.cjs`: topic pages. `why` follows the order of `qs` in the practice files
- `dist/assets/trial-ar.js`: the "try it" questions on the home page

Questions and answer options stay in English on purpose, because the exam and the app lessons are in English.

## Class game join page

`dist/class/` is built from the app repo (`npm run class:join` there). Do not edit it by hand.

## Contact actions

- Email: `yehia.abdellatif01@gmail.com`
- WhatsApp: `+20 115 400 1421`
