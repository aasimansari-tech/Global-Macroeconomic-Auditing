-- ============================================================================
-- Global Macroeconomic Auditing: Core Analytical Query Pipeline (PostgreSQL)
-- ============================================================================

-- 1. Schema Exploration & Dimensional Isolation
-- Confirm footprint: 124 unique developing nations & 25 distinct debt indicators
SELECT
    COUNT(DISTINCT country_name)   AS total_countries,
    COUNT(DISTINCT indicator_code) AS total_indicators
FROM international_debt;

-- 2. Global Debt Aggregation ($3,079,734.49 million USD)
SELECT
    ROUND(SUM(debt), 2) AS total_global_debt_musd
FROM international_debt;

-- 3. Top Debtor Nations (China leads with $285,793.49 million USD)
SELECT
    country_name,
    country_code,
    ROUND(SUM(debt), 2) AS total_debt_musd
FROM international_debt
GROUP BY country_name, country_code
ORDER BY total_debt_musd DESC
LIMIT 15;

-- 4. Categorical Breakdown: Top High-Volume Debt Indicators
SELECT
    indicator_code AS debt_indicator,
    indicator_name,
    ROUND(AVG(debt), 2) AS average_debt_musd
FROM international_debt
GROUP BY debt_indicator, indicator_name
ORDER BY average_debt_musd DESC
LIMIT 10;

-- 5. Targeted Subquery: Highest Single Debt in Long-Term Principal Repayments
SELECT
    country_name,
    country_code,
    indicator_code,
    debt AS long_term_repayment_musd
FROM international_debt
WHERE indicator_code = 'DT.AMT.DLXF.CD'
  AND debt = (
      SELECT MAX(debt)
      FROM international_debt
      WHERE indicator_code = 'DT.AMT.DLXF.CD'
  );

-- 6. Macro-Economic Distribution: Indicator Saturation Across All 124 Nations
SELECT
    indicator_code,
    indicator_name,
    COUNT(DISTINCT country_code) AS nation_count
FROM international_debt
GROUP BY indicator_code, indicator_name
ORDER BY nation_count DESC, indicator_code ASC;
