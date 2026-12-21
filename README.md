# SOVEREIGN — Global Macroeconomic Debt Auditing

An interactive **PostgreSQL Relational Pipeline & Sovereign Debt Observatory** analyzing international debt trends across **124 developing nations** and **25 World Bank debt indicators** (`$3,079,734.49M` total global debt pool).

## Key Features

- **Sovereign Orbital Constellation**: Interactive spatial visualization of sovereign liabilities color-coded by World Bank region, with live hover telemetry and regional filtering.
- **Live PostgreSQL Audit Workbench**: In-browser SQL engine supporting `SELECT`, `WHERE` (`LIKE`, `ILIKE`, scalar subqueries), `GROUP BY`, `ORDER BY`, `LIMIT`, and aggregate functions (`SUM`, `AVG`, `COUNT`, `COUNT(DISTINCT ...)`, `MAX`, `MIN`, `ROUND`) with CSV export.
- **25-Indicator Saturation Matrix**: Highlights the **6 ubiquitous indicators** (124/124 nation saturation, including `DT.AMT.DLXF.CD` and `DT.INT.OFFT.CD`) alongside specialized private-market debt classes.
- **Sovereign Audit Drawer & `Ctrl+K` Command Palette**: Instant drill-down into any nation's full debt ledger.
- **PostgreSQL Scripts (`/sql`)**: Production-ready DDL (`sql/01_schema.sql`) and analytical queries (`sql/02_analysis_queries.sql`).

## Getting Started

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```
