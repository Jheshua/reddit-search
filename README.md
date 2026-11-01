# Nebula

A minimal, fast way to search Reddit posts and comments, including old ones.

Live at https://reddit-search.jheshua-jaramillo.workers.dev

- Search posts and comments by subreddit, author, keywords and date range
- Available in English, Spanish, Portuguese and German
- Shareable search links
- Animated space background
- Plain HTML, CSS and JavaScript modules: no build step, no dependencies

## Project structure

```
public/                     ← the website (this folder is what gets deployed)
├── index.html              page structure and link-preview tags
├── favicon.svg             browser tab icon
├── apple-touch-icon.png    home-screen icon
├── og-image.png            image shown when the link is shared
├── css/
│   ├── base.css            colors, layout, typography
│   ├── components.css      language menu, tabs, search form, result cards
│   └── background.css      nebula, scanlines, frosted glass
└── js/
    ├── main.js             entry point: search form, tabs, startup
    ├── state.js            shared app state
    ├── api/
    │   ├── arcticShift.js  Arctic Shift API client
    │   └── errors.js       translatable error type
    ├── i18n/
    │   ├── i18n.js         translation engine
    │   └── languages/      one file per language (en, es, pt, de)
    ├── ui/
    │   ├── results.js      result cards and error notice
    │   └── languageMenu.js language picker
    ├── background/
    │   └── starfield.js    animated stars
    └── utils/
        ├── format.js       escaping, highlighting, dates
        └── dom.js          DOM helper
```

### Adding a language

1. Copy `public/js/i18n/languages/en.js` to a new file, e.g. `fr.js`, and translate the texts.
2. Import it and add it to `LANGUAGES` in `public/js/i18n/i18n.js`.

## Data

All data comes from the free [Arctic Shift](https://github.com/ArthurHeitmann/arctic_shift) API.
Searches are sent directly from the browser to Arctic Shift. This project is not affiliated with Reddit or Arctic Shift.

To request removal of your data from the archive, use [Arctic Shift's removal form](https://github.com/ArthurHeitmann/arctic_shift).

## Run locally

The page uses JavaScript modules, so it must be served over HTTP (opening the file directly will not work):

```bash
python -m http.server 8080 --directory public
```

Then open http://localhost:8080.
