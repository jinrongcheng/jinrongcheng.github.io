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

## Home page effects
- Hero: `assets/w/hero*.webp` is the photo; `hero-front*.webp` is the same photo with the sky removed, layered over the name. Replace both together.
- Book wall and route line are in `script.js`. Add a stop by adding an `<li class="stop">` to the route list in `index.html`.
