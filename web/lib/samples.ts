/**
 * The two amendment demo claims shown on the homepage.
 *
 * Inputs come from data/synthetic-dataset/claims.json (CLM-POLICY-BEFORE and
 * CLM-POLICY-AFTER). The eligible amounts are asserted by
 * tests/test_policy_amendment.py, so update both together.
 */
export const AMENDMENT_SAMPLES = {
  estimate: 1850,
  amendment: "A-01",
  before: { id: "CLM-POLICY-BEFORE", date: "Jun 30", eligible: 1550 },
  after: { id: "CLM-POLICY-AFTER", date: "Jul 1", eligible: 1150 },
} as const;

const eur = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export const formatEur = (value: number) => eur.format(value);
