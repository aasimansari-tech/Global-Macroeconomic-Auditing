-- ============================================================================
-- Global Macroeconomic Auditing: International Debt Schema (PostgreSQL)
-- Source: The World Bank — International Debt Statistics (IDS)
-- ============================================================================

DROP TABLE IF EXISTS international_debt;

CREATE TABLE international_debt (
    country_name    VARCHAR(100) NOT NULL,
    country_code    CHAR(3)      NOT NULL,
    indicator_name  TEXT         NOT NULL,
    indicator_code  VARCHAR(40)  NOT NULL,
    debt            NUMERIC(18, 2) NOT NULL -- Values in million USD
);

-- Indexes for high-frequency dimensional isolation & aggregation
CREATE INDEX idx_debt_country_code   ON international_debt (country_code);
CREATE INDEX idx_debt_indicator_code ON international_debt (indicator_code);
CREATE INDEX idx_debt_amount_desc    ON international_debt (debt DESC);
