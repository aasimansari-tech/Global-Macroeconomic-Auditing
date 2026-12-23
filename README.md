# SOVEREIGN · Global Macroeconomic Debt Auditing

An interactive **PostgreSQL Relational Pipeline & Sovereign Debt Observatory** analyzing international debt trends across **124 developing nations** and **25 World Bank debt indicators** (`$3,079,734.49M` total global debt pool).

![Sovereign Orbital Constellation](./docs/screenshots/constellation.png)

## Key Features

- **Sovereign Orbital Constellation**: Interactive golden-angle spiral SVG visualization of sovereign liabilities color-coded by World Bank region, with **Top 24 / Top 48 / All 124** scope controls, regional filtering, and live hover telemetry.
- **Live PostgreSQL Audit Workbench**: In-browser SQL engine supporting `SELECT`, `WHERE` (`LIKE`, `ILIKE`, scalar subqueries), `GROUP BY`, `ORDER BY`, `LIMIT`, and aggregates (`SUM`, `AVG`, `COUNT(DISTINCT ...)`, `MAX`, `MIN`, `ROUND`) with **Table / Chart View** toggle and **CSV export**.
- **25-Indicator Saturation Matrix**: Highlights the **6 ubiquitous indicators** (`124/124` nation saturation, including `DT.AMT.DLXF.CD` and `DT.INT.OFFT.CD`) alongside specialized private-market debt classes.
- **Sovereign Liability Audit Drawer**: Click any nation to inspect its **6-Year Debt Trajectory (2018–2023)**, full indicator breakdown, and **Side-by-Side Country Comparison** (e.g., *China vs. India*).
- **`Ctrl+K` / `⌘K` Command Palette**: Instant search across all 124 developing nations, ISO-3 codes, and regions.
- **PostgreSQL Scripts (`/sql`)**: Production-ready DDL ([01_schema.sql](./sql/01_schema.sql)) and analytical queries ([02_analysis_queries.sql](./sql/02_analysis_queries.sql)).

## Architecture

```text
World Bank IDS Dataset (124 Nations · 25 Indicators)
   ├──▶ PostgreSQL Pipeline (sql/01_schema.sql & sql/02_analysis_queries.sql)
   └──▶ In-Browser SQL Engine (src/engine/sqlRunner.ts)
           ├──▶ Sovereign Orbital Constellation (Top 24 / 48 / 124 + Regions)
           ├──▶ Live SQL Workbench (Table + Interactive Chart View + CSV)
           ├──▶ 25-Indicator Saturation & Density Matrix
           └──▶ Sovereign Audit Drawer (6-Year Trajectory + Country Comparison)
```

## Getting Started

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```
