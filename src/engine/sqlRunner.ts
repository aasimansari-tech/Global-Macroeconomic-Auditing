import { INTERNATIONAL_DEBT_DATA, type DebtRecord } from '../data/internationalDebt';

export interface QueryResult {
  columns: string[];
  rows: Record<string, string | number>[];
  executionMs: number;
  scannedRows: number;
  error?: string;
}

export interface PresetQuery {
  id: string;
  label: string;
  tag: string;
  description: string;
  sql: string;
}

export const PRESET_QUERIES: PresetQuery[] = [
  {
    id: 'schema-footprint',
    label: '01 / Dimensional Footprint',
    tag: 'SCHEMA',
    description: 'Isolates unique developing nations and distinct World Bank debt indicators.',
    sql: `SELECT
  COUNT(DISTINCT country_name) AS total_countries,
  COUNT(DISTINCT indicator_code) AS total_indicators,
  COUNT(*) AS total_ledger_rows
FROM international_debt;`,
  },
  {
    id: 'global-pool',
    label: '02 / Global Debt Pool',
    tag: 'AGGREGATE',
    description: 'Computes the total outstanding international debt across all tracked territories.',
    sql: `SELECT
  ROUND(SUM(debt), 2) AS total_global_debt_musd
FROM international_debt;`,
  },
  {
    id: 'top-debtors',
    label: '03 / Top Debtor Nations',
    tag: 'GROUP BY',
    description: 'Ranks sovereign nations by combined multi-category external debt load.',
    sql: `SELECT
  country_name,
  country_code,
  region,
  ROUND(SUM(debt), 2) AS total_debt_musd
FROM international_debt
GROUP BY country_name, country_code, region
ORDER BY total_debt_musd DESC
LIMIT 15;`,
  },
  {
    id: 'top-indicators',
    label: '04 / High-Volume Indicators',
    tag: 'AVERAGE',
    description: 'Identifies which debt categories place the largest average strain on economies.',
    sql: `SELECT
  indicator_code AS debt_indicator,
  indicator_name,
  ROUND(AVG(debt), 2) AS average_debt
FROM international_debt
GROUP BY debt_indicator, indicator_name
ORDER BY average_debt DESC
LIMIT 10;`,
  },
  {
    id: 'china-subquery',
    label: '05 / Long-Term Peak Subquery',
    tag: 'SUBQUERY',
    description: 'Cross-references the highest single liability within Long-Term Principal Repayments.',
    sql: `SELECT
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
  );`,
  },
  {
    id: 'saturation',
    label: '06 / Ubiquitous Saturation',
    tag: 'FREQUENCY',
    description: 'Finds systemic indicators carried by all 124 developing nations.',
    sql: `SELECT
  indicator_code,
  indicator_name,
  COUNT(DISTINCT country_code) AS nation_count,
  ROUND(SUM(debt), 2) AS category_total_musd
FROM international_debt
GROUP BY indicator_code, indicator_name
ORDER BY nation_count DESC, category_total_musd DESC
LIMIT 12;`,
  },
];

function stripCommentsAndNormalize(sql: string): string {
  return sql
    .split('\n')
    .map((line) => {
      const idx = line.indexOf('--');
      return idx >= 0 ? line.slice(0, idx) : line;
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/;+$/, '');
}

function splitTopLevelCommas(str: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let inQuote = false;
  let start = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "'" && str[i - 1] !== '\\') {
      inQuote = !inQuote;
    } else if (!inQuote) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 0) {
        parts.push(str.slice(start, i).trim());
        start = i + 1;
      }
    }
  }
  const tail = str.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

function splitTopLevelAnd(str: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let inQuote = false;
  let start = 0;
  const upper = str.toUpperCase();
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "'") inQuote = !inQuote;
    else if (!inQuote) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (depth === 0 && upper.slice(i, i + 5) === ' AND ') {
        parts.push(str.slice(start, i).trim());
        start = i + 5;
        i += 4;
      }
    }
  }
  const tail = str.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

function unquote(val: string): string {
  const trimmed = val.trim();
  if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function evaluateWhere(records: DebtRecord[], whereClause: string): DebtRecord[] {
  if (!whereClause) return records;
  const conditions = splitTopLevelAnd(whereClause);

  // Resolve any scalar subqueries first
  const resolvedConditions = conditions.map((cond) => {
    const subMatch = cond.match(/\(\s*(SELECT\s+[\s\S]+)\s*\)/i);
    if (subMatch) {
      const subRes = executeSql(subMatch[1]);
      if (subRes.error || subRes.rows.length === 0) {
        throw new Error(subRes.error ?? 'Subquery returned no rows');
      }
      const firstCol = subRes.columns[0];
      const scalarVal = subRes.rows[0][firstCol];
      const replacement = typeof scalarVal === 'string' ? `'${scalarVal}'` : String(scalarVal);
      return cond.replace(subMatch[0], replacement);
    }
    return cond;
  });

  return records.filter((row) =>
    resolvedConditions.every((cond) => {
      const likeMatch = cond.match(/^(\w+)\s+(I?LIKE)\s+'([^']*)'$/i);
      if (likeMatch) {
        const [, col, op, pattern] = likeMatch;
        const val = String((row as unknown as Record<string, unknown>)[col] ?? '');
        const regexStr = '^' + pattern.replace(/%/g, '.*').replace(/_/g, '.') + '$';
        const flags = op.toUpperCase() === 'ILIKE' ? 'i' : '';
        return new RegExp(regexStr, flags).test(val);
      }

      const cmpMatch = cond.match(/^(\w+)\s*(=|!=|<>|>=|<=|>|<)\s*(.+)$/);
      if (cmpMatch) {
        const [, col, op, rawRight] = cmpMatch;
        const leftVal = (row as unknown as Record<string, unknown>)[col];
        if (leftVal === undefined) {
          throw new Error(`Unknown column "${col}" in WHERE clause`);
        }
        const rightStr = unquote(rawRight);
        const rightNum = Number(rightStr);
        const isNumeric = typeof leftVal === 'number' && !Number.isNaN(rightNum);

        if (isNumeric) {
          const l = leftVal as number;
          switch (op) {
            case '=': return Math.abs(l - rightNum) < 1e-6;
            case '!=':
            case '<>': return Math.abs(l - rightNum) >= 1e-6;
            case '>': return l > rightNum;
            case '<': return l < rightNum;
            case '>=': return l >= rightNum;
            case '<=': return l <= rightNum;
          }
        } else {
          const l = String(leftVal);
          switch (op) {
            case '=': return l === rightStr;
            case '!=':
            case '<>': return l !== rightStr;
            case '>': return l > rightStr;
            case '<': return l < rightStr;
            case '>=': return l >= rightStr;
            case '<=': return l <= rightStr;
          }
        }
      }
      throw new Error(`Unsupported WHERE condition: "${cond}"`);
    })
  );
}

interface SelectField {
  expr: string;
  alias: string;
}

function parseSelectFields(selectClause: string): SelectField[] {
  if (selectClause.trim() === '*') {
    return [
      { expr: 'country_name', alias: 'country_name' },
      { expr: 'country_code', alias: 'country_code' },
      { expr: 'region', alias: 'region' },
      { expr: 'indicator_code', alias: 'indicator_code' },
      { expr: 'indicator_name', alias: 'indicator_name' },
      { expr: 'debt', alias: 'debt' },
    ];
  }
  return splitTopLevelCommas(selectClause).map((raw) => {
    const asMatch = raw.match(/^([\s\S]+?)\s+AS\s+([a-zA-Z_]\w*)$/i);
    if (asMatch) {
      return { expr: asMatch[1].trim(), alias: asMatch[2].trim() };
    }
    const cleanName = raw.replace(/[^a-zA-Z0-9_]/g, '_').replace(/^_+|_+$/g, '');
    return { expr: raw.trim(), alias: cleanName || 'col' };
  });
}

function computeAggregate(expr: string, groupRows: DebtRecord[]): string | number {
  const trimmed = expr.trim();

  // Check ROUND(inner, digits)
  const roundMatch = trimmed.match(/^ROUND\(([\s\S]+),\s*(\d+)\)$/i);
  if (roundMatch) {
    const innerVal = Number(computeAggregate(roundMatch[1], groupRows));
    const digits = Number(roundMatch[2]);
    return Number(innerVal.toFixed(digits));
  }

  if (/^COUNT\(\s*\*\s*\)$/i.test(trimmed)) {
    return groupRows.length;
  }

  const countDistinctMatch = trimmed.match(/^COUNT\(\s*DISTINCT\s+(\w+)\s*\)$/i);
  if (countDistinctMatch) {
    const col = countDistinctMatch[1];
    return new Set(groupRows.map((r) => (r as unknown as Record<string, unknown>)[col])).size;
  }

  const aggMatch = trimmed.match(/^(SUM|AVG|MAX|MIN|COUNT)\(\s*(\w+)\s*\)$/i);
  if (aggMatch) {
    const [, fn, col] = aggMatch;
    const nums = groupRows.map((r) => Number((r as unknown as Record<string, unknown>)[col]));
    switch (fn.toUpperCase()) {
      case 'SUM':
        return Number(nums.reduce((a, b) => a + b, 0).toFixed(2));
      case 'AVG':
        return Number((nums.reduce((a, b) => a + b, 0) / Math.max(1, nums.length)).toFixed(2));
      case 'MAX':
        return Math.max(...nums);
      case 'MIN':
        return Math.min(...nums);
      case 'COUNT':
        return nums.length;
    }
  }

  // Plain column reference
  const val = (groupRows[0] as unknown as Record<string, unknown>)[trimmed];
  if (val === undefined) {
    throw new Error(`Unknown column or expression "${trimmed}"`);
  }
  return val as string | number;
}

function hasAggregateExpression(fields: SelectField[]): boolean {
  return fields.some((f) => /\b(SUM|AVG|COUNT|MAX|MIN)\s*\(/i.test(f.expr));
}

export function executeSql(rawSql: string): QueryResult {
  const t0 = performance.now();
  try {
    const sql = stripCommentsAndNormalize(rawSql);
    if (!sql) {
      return { columns: [], rows: [], executionMs: 0, scannedRows: 0, error: 'Empty SQL statement.' };
    }

    const match = sql.match(
      /^SELECT\s+([\s\S]+?)\s+FROM\s+([a-zA-Z_]\w*)(?:\s+WHERE\s+([\s\S]+?))?(?:\s+GROUP\s+BY\s+([\s\S]+?))?(?:\s+ORDER\s+BY\s+([\s\S]+?))?(?:\s+LIMIT\s+(\d+))?$/i
    );

    if (!match) {
      return {
        columns: [],
        rows: [],
        executionMs: 0,
        scannedRows: 0,
        error: 'Syntax error: Expected SELECT ... FROM international_debt [WHERE ...] [GROUP BY ...] [ORDER BY ...] [LIMIT N].',
      };
    }

    const [, selectClause, tableName, whereClause, groupByClause, orderByClause, limitClause] = match;

    if (tableName.toLowerCase() !== 'international_debt') {
      return {
        columns: [],
        rows: [],
        executionMs: 0,
        scannedRows: 0,
        error: `Relation "${tableName}" does not exist. Available table: international_debt.`,
      };
    }

    const scannedRows = INTERNATIONAL_DEBT_DATA.length;
    const filtered = whereClause ? evaluateWhere(INTERNATIONAL_DEBT_DATA, whereClause) : INTERNATIONAL_DEBT_DATA;
    const fields = parseSelectFields(selectClause);

    // Map aliases to expressions so GROUP BY / ORDER BY can reference aliases (e.g. `debt_indicator`)
    const aliasToExpr = new Map<string, string>();
    for (const f of fields) {
      aliasToExpr.set(f.alias, f.expr);
    }

    let resultRows: Record<string, string | number>[] = [];

    if (groupByClause) {
      const groupCols = splitTopLevelCommas(groupByClause).map((c) => aliasToExpr.get(c) ?? c);
      const buckets = new Map<string, DebtRecord[]>();

      for (const row of filtered) {
        const key = groupCols
          .map((c) => String((row as unknown as Record<string, unknown>)[c] ?? ''))
          .join('||');
        const list = buckets.get(key);
        if (list) list.push(row);
        else buckets.set(key, [row]);
      }

      for (const groupRows of buckets.values()) {
        const out: Record<string, string | number> = {};
        for (const f of fields) {
          out[f.alias] = computeAggregate(f.expr, groupRows);
        }
        resultRows.push(out);
      }
    } else if (hasAggregateExpression(fields)) {
      const out: Record<string, string | number> = {};
      for (const f of fields) {
        out[f.alias] = computeAggregate(f.expr, filtered);
      }
      resultRows.push(out);
    } else {
      resultRows = filtered.map((row) => {
        const out: Record<string, string | number> = {};
        for (const f of fields) {
          out[f.alias] = computeAggregate(f.expr, [row]);
        }
        return out;
      });
    }

    if (orderByClause) {
      const orderSpecs = splitTopLevelCommas(orderByClause).map((spec) => {
        const parts = spec.trim().split(/\s+/);
        const col = parts[0];
        const dir = (parts[1]?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC') as 'ASC' | 'DESC';
        return { col, dir };
      });

      resultRows.sort((a, b) => {
        for (const { col, dir } of orderSpecs) {
          const av = a[col];
          const bv = b[col];
          if (av === bv) continue;
          let cmp = 0;
          if (typeof av === 'number' && typeof bv === 'number') {
            cmp = av - bv;
          } else {
            cmp = String(av).localeCompare(String(bv));
          }
          return dir === 'DESC' ? -cmp : cmp;
        }
        return 0;
      });
    }

    if (limitClause) {
      const limit = Number(limitClause);
      resultRows = resultRows.slice(0, limit);
    }

    const executionMs = Number((performance.now() - t0).toFixed(2));
    return {
      columns: fields.map((f) => f.alias),
      rows: resultRows,
      executionMs,
      scannedRows,
    };
  } catch (err) {
    return {
      columns: [],
      rows: [],
      executionMs: Number((performance.now() - t0).toFixed(2)),
      scannedRows: INTERNATIONAL_DEBT_DATA.length,
      error: err instanceof Error ? err.message : 'Query execution failed',
    };
  }
}
