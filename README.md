# SOVRN Growth

The site behind sovrngrowth.com.

- `/` is the SOVRN Growth home page (masterclass enrollment systems for
  transformational founders). It is served as one static file,
  `site-root/index.html`, with its fonts in `site-root/fonts/growth/` and its
  images in `site-root/img/growth/`. Its source lives in `home/`. To rebuild it:
  `cd home && PRODUCTION=1 OUT=../site-root node build.js`. Only those files
  are written; every other page under `site-root/` is left alone.
- `/dental/`, `/restoration/`, `/p/…`, `/demo/…`, `/proposal/…`, `/agreement/…`,
  `/privacy/` and `/terms/` are static pages under `site-root/`, copied into
  `dist/` at the end of the build.
- `/hvac/` is the original HVAC response-layer site, kept as an archive. It's
  the React app in `src/`, built with Vite's `base: '/hvac/'` into `dist/hvac/`,
  and it's marked `noindex`.

## Commands

- `npm run dev` starts the local Vite server for the HVAC archive.
- `npm run assets` generates the favicon set and 1200×630 social image.
- `npm run build` builds the HVAC archive, renders it on the server and injects
  the markup into `dist/hvac/index.html`, copies the home page into `dist/`,
  then checks both.

The HVAC privacy and terms pages live at `public/privacy/index.html` and
`public/terms/index.html`. They're copied into `dist/hvac/` and are not React
routes.
