# jinrongcheng.ca

Static site on GitHub Pages. No build step: edit the HTML, `style.css` and `script.js` directly.
The header and footer are repeated in each page, so change them everywhere at once.

- `index.html` home; `about/`, `experience/`, `projects/`, `events/`, `contact/`, `media/`
- `events/*.ics` calendar files
- `assets/w/` resized WebP photos used by the pages; `assets/*.jpg` originals
- `assets/fonts/` Archivo (SIL Open Font License), self-hosted
- `CNAME` custom domain

Design: navy `#0b1f3a`, red `#c8102e`, sky `#eef1f4`. Archivo, condensed for headlines.
Motion respects `prefers-reduced-motion`. Personal site, not a candidacy page: no vote or donate language.

## Editing content
- Published pieces (shown on Media): `content/writing.js`.
- Career timeline: the `.job` entries in `experience/index.html`.
- The four styles: `themes.css`; picker: `theme.js`.
- The header and footer are repeated in each page's HTML.
