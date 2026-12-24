# The Impact of AI on the Environment and Energy Consumption

**Università di Genova** · Course project *Mapping the Impact of AI through Data*  
**Group:** Insights  
**Team members:** Pantea Rezaei · Bahareh BaradaranSalmas · Yasin Gourkani · Ferdaws Ghanney

Interactive website that maps electricity, water and carbon footprints of AI using open data.

## Live site

**https://yasin6606.github.io/mapping-ai-impact/**

## Repository

https://github.com/yasin6606/mapping-ai-impact

## Theme & sources

| Source | Focus |
|--------|--------|
| [IEA – Energy and AI](https://www.iea.org/reports/key-questions-on-energy-and-ai) | Data-centre & AI electricity demand |
| [Stanford HAI AI Index 2026](https://hai.stanford.edu/ai-index/2026-ai-index-report) | Power capacity, training emissions, water estimates |
| [Epoch AI – Energy](https://epoch.ai/topics/energy) | Training power trends |
| Operator ESG reports | Site-level water & electricity |

## Site structure

```
index.html                    ← homepage and project framing
comparing.html                ← five electricity-mix comparisons and methodology
comparison.csv                ← six-country, 2025 comparison snapshot
comparison-provenance.json    ← source fields, retrieval date, checksums and data rules
electricity-mix.csv           ← values used by the Mix charts and Trends pages
ELECTRICITY-MIX-DATA.md       ← coverage, source and missing-value notes
assets/world-land.svg         ← world map geography
css/
  styles.css                  ← shared site styles
  world-map.css               ← world map styles
  comparison.css              ← comparisons page styles
js/
  charts.js                   ← reusable D3 chart helpers
  world-map.js                ← world map interactions
  theme-restore.js            ← keeps the theme in sync after back navigation
comparison.js                 ← comparisons page interactions
pages/
  world-map.html              ← global data-centre electricity and regional map
  trends.html                 ← time-series, distribution, scatter and ridgeline charts
  energy.html                 ← electricity demand and growth
  europe.html                 ← European location and grid context
  charts.html                 ← electricity-mix visualizations
  water.html                  ← cooling and WUE
  carbon.html                 ← training emissions and grid context
  adoption.html               ← enterprise AI adoption
  investment.html             ← investment and compute
  research.html               ← research and model transparency
scripts/
  validate_data.py            ← data snapshot integrity checks
```

## Run locally

The site is static HTML, CSS and JavaScript; no build step or package installation is required.

1. Open a terminal in the repository root.
2. Start a local static server:

   ```bash
   python3 -m http.server 8000
   ```

3. Open http://localhost:8000 in a browser.

Run the server from the repository root so the relative links and assets resolve correctly. The D3.js library and web fonts are loaded from external CDNs, so an internet connection is needed for those resources.

## Data, sources and validation

- `comparison.csv` is the fixed 2025 six-country dataset used by `comparing.html`. The adjacent `comparison-provenance.json` records the upstream source URL, selected fields, retrieval date, checksums, missing-value handling and composition checks. The page itself documents definitions, preparation and limitations.
- `electricity-mix.csv` is the chart-value snapshot used by `pages/charts.html` and `pages/trends.html`. It includes 2024 values for ten countries and the 2020 coal values used in the ridgeline chart. The unused 2020 cells are blank rather than imputed. See `ELECTRICITY-MIX-DATA.md`.
- `assets/world-land.svg` supplies the geography used by the interactive world map. Rounded regional and global series are kept in `js/world-map.js`.
- Scenario and regional values for the Energy and Carbon pages are embedded in their page scripts and are labelled as rounded or illustrative in the page notes.

Check that the committed data snapshots still agree with the charts and provenance metadata:

```bash
python3 scripts/validate_data.py
```

**Reproducibility scope:** this validator checks the committed outputs and their consistency; it does not fetch or preprocess the publishers' raw datasets. A source-to-output preprocessing script and its raw input snapshot are still needed if the submission is expected to regenerate all chart data from the original sources.

## Requirements checklist

- [x] Public GitHub repo + GitHub Pages
- [x] `index.html` with title, group + members, project description, secondary-page previews
- [x] Trends & distributions page with a time series, box plot, jitter plot, scatter plot and ridgeline plot
- [x] Semantic HTML5 (headings, paragraphs, lists)
- [x] Shared CSS is centralized under `css/`; the Mix charts page retains a small page-specific style block
- [x] Roboto Slab (titles) + Fira Sans (body)

## Licence

Data under original publishers’ licences.  
Site © 2026 Group Insights · Università di Genova.
