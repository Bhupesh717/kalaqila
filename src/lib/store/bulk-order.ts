export type BulkTierConfig = {
  minUnits: number;
  percent: number;
};

export type BulkTier = BulkTierConfig & {
  label: string;
};

export const MIN_BULK_QUANTITY = 50;

export const BULK_ITEMS_STORAGE_KEY = "kalaqila_bulk_items";
export const BULK_NOTES_STORAGE_KEY = "kalaqila_bulk_notes";

/**
 * Default tiered wholesale bulk discounts used when admin settings have not customized tiers yet.
 */
export const BULK_DISCOUNT_TIERS: BulkTier[] = [
  { minUnits: 50, percent: 5, label: "50+ · 5% OFF" },
  { minUnits: 100, percent: 10, label: "100+ · 10% OFF" },
  { minUnits: 200, percent: 15, label: "200+ · 15% OFF" },
  { minUnits: 500, percent: 20, label: "500+ · 20% OFF" },
  { minUnits: 1000, percent: 25, label: "1000+ · 25% OFF" },
];

export function normalizeBulkTiers(raw?: BulkTierConfig[] | null): BulkTier[] {
  if (raw === undefined || raw === null) {
    return BULK_DISCOUNT_TIERS;
  }

  const byUnits = new Map<number, BulkTier>();
  for (const item of raw) {
    const minUnits = Math.trunc(Number(item?.minUnits) || 0);
    const percent = Math.min(90, Math.max(0, Math.round((Number(item?.percent) || 0) * 100) / 100));
    if (minUnits < 1) continue;
    byUnits.set(minUnits, {
      minUnits,
      percent,
      label: `${minUnits}+ · ${percent}% OFF`,
    });
  }

  return Array.from(byUnits.values()).sort((a, b) => a.minUnits - b.minUnits);
}

export function getMinBulkQuantity(tiers: BulkTier[] = BULK_DISCOUNT_TIERS): number {
  return tiers.length > 0 ? tiers[0].minUnits : MIN_BULK_QUANTITY;
}

export function getMaxBulkDiscountPercent(tiers: BulkTier[] = BULK_DISCOUNT_TIERS): number {
  if (tiers.length === 0) return 0;
  return tiers.reduce((max, t) => Math.max(max, t.percent), 0);
}

export function getActiveBulkTier(
  totalUnits: number,
  tiers: BulkTier[] = BULK_DISCOUNT_TIERS,
): BulkTier | null {
  for (let i = tiers.length - 1; i >= 0; i -= 1) {
    if (totalUnits >= tiers[i].minUnits) {
      return tiers[i];
    }
  }
  return null;
}

export function getNextBulkTier(
  totalUnits: number,
  tiers: BulkTier[] = BULK_DISCOUNT_TIERS,
): BulkTier | null {
  for (const tier of tiers) {
    if (totalUnits < tier.minUnits) {
      return tier;
    }
  }
  return null;
}

export function computeBulkDiscount(
  subtotal: number,
  totalUnits: number,
  tiers: BulkTier[] = BULK_DISCOUNT_TIERS,
): number {
  const tier = getActiveBulkTier(totalUnits, tiers);
  if (!tier || subtotal <= 0 || tier.percent <= 0) return 0;
  return Math.round(subtotal * (tier.percent / 100) * 100) / 100;
}
