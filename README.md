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
- Arabic pages: `content/arabic.cjs`

## Class game join page

`dist/class/` is built from the app repo (`npm run class:join` there). Do not edit it by hand.

## Contact actions

- Email: `yehia.abdellatif01@gmail.com`
- WhatsApp: `+20 115 400 1421`
