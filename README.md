# jinrongcheng.ca

Static personal portfolio hosted on GitHub Pages. No build step or package manager is required.

## Existing site
- `index.html` — home
- `about/`, `experience/`, `projects/`, `events/`, `contact/`, `media/`, `social/`
- `assets/w/` — optimized WebP photographs
- `assets/fonts/` — self-hosted Archivo font
- `style.css`, `extras.css`, `script.js`, `extras.js`, `player.js` — existing site styling and interactions

## Portfolio additions
- `map/` — interactive Toronto map with broad public landmarks and neighbourhood references
- `impact/` — animated impact dashboard using the figures already reported in the portfolio
- `timeline/` — expandable career timeline
- `policy/` — searchable policy notebook with clearly labelled research outlines
- `publication/` — editorial home for longer essays and interviews
- `data/` — local CSV visualization tool and links to public datasets
- `archive/` — searchable and filterable photo archive
- `case-studies/` — project case-study index
- `projects/yinc/` — dedicated Youth Impact Network of Canada case study
- `case-studies/fresh-and-fair/`, `case-studies/constituency-work/` — additional case studies

## Themes
`themes.css` and `themes.js` add four selectable visual themes:
- Campaign (default)
- Editorial
- Modern minimal
- Digital archive

The visitor's preference is stored locally in their browser. The default remains the existing navy, red and white campaign-inspired identity.

## Interactive components
`explore.css` and `explore.js` provide the new page layouts, Leaflet map integration, animated metrics, timeline interactions, archive filtering, and a CSV chart tool. CSV files are processed locally in the browser and are not uploaded.

The map uses Leaflet and OpenStreetMap tiles from external services. Map pins are deliberately limited to public landmarks or broad neighbourhood reference points; they do not represent private addresses or exact constituent/campaign locations.

## Content and accuracy
Impact numbers are based on existing self-reported portfolio content. Captions preserve the metric's scope; figures should not be summed together. Policy pages distinguish research questions and outlines from published findings. Add sourced articles, media links, exact event dates and additional approved photos only when verified.

## Deployment
GitHub Pages serves the static files directly. Keep the root `CNAME` file and the custom domain configuration intact. There is no build command. After changes, verify the site on desktop and mobile and check the browser console, external map tile loading, nested routes and Spotify playback/navigation.
