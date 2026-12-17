/** Transparent reputation formula (0-1000). Inputs must come from verified on-chain data (Phase 4). */
export type ChainStats = { verifiedTx: number; activeWeeks: number; counterparties: number; walletAgeDays: number };

export const WEIGHTS = [
  { key: "verifiedTx", label: "Verified transactions", cap: 100, points: 300 },
  { key: "activeWeeks", label: "Active weeks (consistency)", cap: 26, points: 350 },
  { key: "counterparties", label: "Unique counterparties", cap: 25, points: 200 },
  { key: "walletAgeDays", label: "Wallet age (days)", cap: 365, points: 150 },
] as const;

export function reputationScore(s: ChainStats): number {
  const total = WEIGHTS.reduce((sum, w) => {
    const v = Number.isFinite(s[w.key]) ? Math.max(0, s[w.key]) : 0;
    return sum + (Math.min(v, w.cap) / w.cap) * w.points;
  }, 0);
  return Math.floor(total);
}
