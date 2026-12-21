# Electricity-mix chart snapshot

This file is a tabular snapshot of the values already embedded in the project's Mix charts and Trends pages. It is included so the numeric inputs used by those visualizations are inspectable in the repository.

## Coverage

- **2024:** eight generation-source values (solar, wind, hydropower, nuclear, gas, oil, coal and bioenergy) for the ten countries shown on the Mix charts and Trends pages.
- **2020:** coal generation only for the eight countries used by the ridgeline comparison. All other 2020 cells are intentionally blank because those values are not used by that chart and were not present in the embedded project series.
- Blank cells are missing/not supplied values. They are not zero and have not been imputed.
- Values are in terawatt-hours (TWh).

## Source attribution

The existing chart pages attribute the 2024 generation series and the coal comparison to Ember's Yearly Electricity Data, distributed by Our World in Data:

- [Ember – Yearly Electricity Data](https://ember-energy.org/data/yearly-electricity-data/)
- [Our World in Data – Electricity mix](https://ourworldindata.org/grapher/electricity-mix)

The CSV mirrors the chart values currently committed in `pages/charts.html` and `pages/trends.html`; it is not a full raw download from either publisher. The source publishers may revise historical values. For that reason, this project snapshot should be treated as the fixed input used by the current charts, not as the latest available dataset.

## Integrity check

From the repository root, run:

```bash
python3 scripts/validate_data.py
```

The check compares this snapshot with the values embedded in the two chart pages, validates the 2020 coal series, and checks the checksum and share totals of the separate 2025 comparison snapshot. It validates consistency; it does not download, clean or regenerate the publishers' raw source data.
