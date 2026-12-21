#!/usr/bin/env python3
"""Validate the committed data snapshots against the chart data embedded in the site.

Run from any directory:
    python3 scripts/validate_data.py

This is an integrity check, not a downloader or a replacement for the original
source-data preprocessing workflow.
"""
from __future__ import annotations

import csv
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MIX_COLUMNS = [
    "Solar", "Wind", "Hydropower", "Nuclear",
    "Gas", "Oil", "Coal", "Bioenergy",
]
MIX_COUNTRIES = {
    "Germany", "France", "United Kingdom", "Spain", "Italy",
    "Netherlands", "Poland", "Sweden", "Norway", "Ireland",
}
COAL_2020 = {
    "Germany": 134.60,
    "Poland": 107.40,
    "Italy": 13.38,
    "Netherlands": 7.62,
    "United Kingdom": 5.70,
    "Spain": 5.52,
    "France": 3.09,
    "Ireland": 0.67,
}


class ValidationError(Exception):
    """Raised when a committed project data invariant is violated."""


def require(condition: bool, message: str) -> None:
    if not condition:
        raise ValidationError(message)


def read_csv(path: Path) -> tuple[list[str], list[dict[str, str]]]:
    require(path.is_file(), f"Missing required file: {path.relative_to(ROOT)}")
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        require(reader.fieldnames is not None, f"{path.name} has no header")
        rows = list(reader)
        return list(reader.fieldnames), rows


def numeric(value: str, where: str) -> float:
    try:
        result = float(value)
    except (TypeError, ValueError):
        raise ValidationError(f"Expected a numeric value at {where}; got {value!r}")
    require(result >= 0, f"Negative value at {where}: {result}")
    return result


def compare_embedded_array(
    page: Path,
    variable: str,
    csv_rows: dict[tuple[str, int], dict[str, str]],
    year: int,
    columns: dict[str, str],
) -> int:
    text = page.read_text(encoding="utf-8")
    match = re.search(
        rf"\bvar\s+{re.escape(variable)}\s*=\s*\[(.*?)\];",
        text,
        flags=re.DOTALL,
    )
    require(match is not None, f"{page.relative_to(ROOT)}: missing {variable} array")

    row_pattern = re.compile(
        r"\{\s*country\s*:\s*['\"](?P<country>[^'\"]+)['\"]\s*,(?P<fields>[^}]+)\}"
    )
    field_pattern = re.compile(
        r"(?P<field>[A-Za-z_]\w*)\s*:\s*(?P<value>-?\d+(?:\.\d+)?)"
    )
    count = 0

    for item in row_pattern.finditer(match.group(1)):
        country = item.group("country")
        values = {
            field.group("field"): float(field.group("value"))
            for field in field_pattern.finditer(item.group("fields"))
        }
        key = (country, year)
        require(key in csv_rows, f"{page.name}: {country} {year} is missing from electricity-mix.csv")
        snapshot = csv_rows[key]

        for js_field, csv_field in columns.items():
            require(js_field in values, f"{page.name}: {variable}.{js_field} is missing for {country}")
            actual = numeric(snapshot[csv_field], f"{country} {year} {csv_field}")
            expected = values[js_field]
            require(
                abs(actual - expected) < 1e-8,
                f"{page.name}: {country} {year} {csv_field} differs from {variable} "
                f"({actual} != {expected})",
            )
        count += 1

    require(count > 0, f"{page.name}: no rows parsed from {variable}")
    return count


def validate_comparison_javascript(rows: list[dict[str, str]]) -> None:
    script = ROOT / "comparison.js"
    text = script.read_text(encoding="utf-8")
    match = re.search(r"\bvar\s+rows\s*=\s*(\[.*?\]);", text, flags=re.DOTALL)
    require(match is not None, "comparison.js has no embedded rows array")
    embedded = json.loads(match.group(1))
    by_country = {row["country"]: row for row in rows}
    require(len(embedded) == len(rows), "comparison.js row count differs from comparison.csv")

    fields = {
        "intensity": "electricity_carbon_intensity_gco2eq_per_kwh",
        "fossil": "fossil_fuels_electricity_share_pct",
        "renewables": "renewables_electricity_share_pct",
        "nuclear": "nuclear_electricity_share_pct",
        "wind": "wind_electricity_share_pct",
        "solar": "solar_electricity_share_pct",
        "hydro": "hydro_electricity_share_pct",
        "coal": "coal_electricity_share_pct",
        "gas": "gas_electricity_share_pct",
    }
    for item in embedded:
        country = item.get("country")
        require(country in by_country, f"comparison.js has an unexpected country: {country}")
        snapshot = by_country[country]
        require(int(item["year"]) == int(snapshot["year"]), f"comparison.js year differs for {country}")
        for js_field, csv_field in fields.items():
            actual = numeric(str(item[js_field]), f"comparison.js {country} {js_field}")
            expected = numeric(snapshot[csv_field], f"comparison.csv {country} {csv_field}")
            require(
                abs(actual - expected) < 1e-8,
                f"comparison.js {country} {js_field} differs from comparison.csv",
            )


def validate_comparison_snapshot() -> None:
    path = ROOT / "comparison.csv"
    fields, rows = read_csv(path)
    provenance_path = ROOT / "comparison-provenance.json"
    require(provenance_path.is_file(), "Missing comparison-provenance.json")
    provenance = json.loads(provenance_path.read_text(encoding="utf-8"))

    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    expected_digest = provenance.get("subset_sha256")
    require(expected_digest, "comparison-provenance.json has no subset_sha256")
    require(
        digest == expected_digest,
        "comparison.csv checksum does not match comparison-provenance.json "
        f"(expected {expected_digest}, got {digest})",
    )

    expected_fields = {
        "country", "year",
        "electricity_carbon_intensity_gco2eq_per_kwh",
        "fossil_fuels_electricity_share_pct",
        "renewables_electricity_share_pct",
        "nuclear_electricity_share_pct",
        "wind_electricity_share_pct",
        "solar_electricity_share_pct",
        "hydro_electricity_share_pct",
        "coal_electricity_share_pct",
        "gas_electricity_share_pct",
    }
    require(expected_fields.issubset(set(fields)), "comparison.csv is missing one or more expected columns")
    expected_countries = set(provenance.get("countries", []))
    require({row["country"] for row in rows} == expected_countries, "comparison.csv country set differs from provenance")
    require(len(rows) == len(expected_countries), "comparison.csv has duplicate or unexpected country rows")

    for row in rows:
        require(int(row["year"]) == int(provenance["year"]), f"Unexpected year for {row['country']}")
        total = sum(
            numeric(row[field], f"{row['country']} {field}")
            for field in (
                "fossil_fuels_electricity_share_pct",
                "renewables_electricity_share_pct",
                "nuclear_electricity_share_pct",
            )
        )
        tolerance = float(provenance.get("composition_check_tolerance_percentage_points", 0.02))
        require(
            abs(total - 100.0) <= tolerance,
            f"{row['country']}: generation shares sum to {total:.6f}%, outside ±{tolerance} pp",
        )

    validate_comparison_javascript(rows)


def validate_mix_snapshot() -> None:
    path = ROOT / "electricity-mix.csv"
    fields, rows = read_csv(path)
    expected_fields = ["Entity", "Year", *MIX_COLUMNS]
    require(fields == expected_fields, "electricity-mix.csv has an unexpected column order or schema")

    keyed: dict[tuple[str, int], dict[str, str]] = {}
    for row in rows:
        key = (row["Entity"], int(row["Year"]))
        require(key not in keyed, f"Duplicate electricity-mix row: {key}")
        keyed[key] = row
        require(row["Entity"] in MIX_COUNTRIES, f"Unexpected country in electricity-mix.csv: {row['Entity']}")
        if key[1] == 2024:
            for column in MIX_COLUMNS:
                numeric(row[column], f"{key[0]} 2024 {column}")
        elif key[1] == 2020:
            require(row["Coal"] != "", f"{key[0]} 2020 is missing the coal value used in the ridgeline")
            numeric(row["Coal"], f"{key[0]} 2020 Coal")
            for column in MIX_COLUMNS:
                if column != "Coal":
                    require(row[column] == "", f"{key[0]} 2020 {column} should remain blank; it is not used by the chart")
        else:
            raise ValidationError(f"Unexpected year in electricity-mix.csv: {key[1]}")

    countries_2024 = {country for country, year in keyed if year == 2024}
    countries_2020 = {country for country, year in keyed if year == 2020}
    require(countries_2024 == MIX_COUNTRIES, "2024 electricity-mix country set is incomplete")
    require(countries_2020 == set(COAL_2020), "2020 coal country set differs from the ridgeline series")

    for country, value in COAL_2020.items():
        actual = numeric(keyed[(country, 2020)]["Coal"], f"{country} 2020 Coal")
        require(abs(actual - value) < 1e-8, f"{country} 2020 Coal differs from the chart's ridgeline value")

    chart_columns = {column: column for column in MIX_COLUMNS}
    charts_page = ROOT / "pages" / "charts.html"
    trends_page = ROOT / "pages" / "trends.html"
    chart_count = compare_embedded_array(charts_page, "mix2024", keyed, 2024, chart_columns)
    trends_count = compare_embedded_array(trends_page, "mix", keyed, 2024, chart_columns)
    compare_embedded_array(charts_page, "coalChange", keyed, 2020, {"y2020": "Coal"})
    compare_embedded_array(trends_page, "coal", keyed, 2020, {"y2020": "Coal"})
    compare_embedded_array(trends_page, "coal", keyed, 2024, {"y2024": "Coal"})
    print(f"  electricity-mix.csv: {len(rows)} rows; {chart_count} chart and {trends_count} trend rows match")


def main() -> int:
    try:
        validate_comparison_snapshot()
        print("  comparison.csv: checksum, country/year selection, and generation-share totals match")
        validate_mix_snapshot()
        print("Data snapshot validation passed.")
        return 0
    except (OSError, KeyError, ValueError, json.JSONDecodeError, ValidationError) as error:
        print(f"Data snapshot validation failed: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
