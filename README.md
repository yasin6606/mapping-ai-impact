# The Impact of AI on the Environment and Energy Consumption

**Università di Genova** · Course project *Mapping the Impact of AI through Data*  
**Group:** Insights  
**Team members:** Yasin · Bahareh · Pantea · Ferdaws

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
index.html          ← main page
css/styles.css      ← liquid glass design (Roboto Slab + Fira Sans)
pages/
  world-map.html    ← global data-centre electricity and regional map
  trends.html       ← time-series, distribution, scatter and ridgeline charts
  energy.html       ← electricity demand & growth
  water.html        ← cooling & WUE
  carbon.html       ← training emissions & grid context
```

## Requirements checklist

- [x] Public GitHub repo + GitHub Pages
- [x] `index.html` with title, group + members, project description, secondary-page previews
- [x] Trends & distributions page with a time series, box plot, jitter plot, scatter plot and ridgeline plot
- [x] Semantic HTML5 (headings, paragraphs, lists)
- [x] All CSS in dedicated file; SVG styled only via selectors (no inline styles)
- [x] Roboto Slab (titles) + Fira Sans (body)

## Licence

Data under original publishers’ licences.  
Site © 2026 Group Insights · Università di Genova.
