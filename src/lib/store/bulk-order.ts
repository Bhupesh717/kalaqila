export type BulkTier = {
  minUnits: number;
  percent: number;
  label: string;
};

export const MIN_BULK_QUANTITY = 50;

export const BULK_PRESET_QUANTITIES = [50, 100, 200, 500, 1000] as const;

export const BULK_ITEMS_STORAGE_KEY = "kalaqila_bulk_items";
export const BULK_NOTES_STORAGE_KEY = "kalaqila_bulk_notes";

/**
 * Tiered wholesale bulk discounts (mirrored authoritatively by OrderService::BULK_DISCOUNT_TIERS).
 */
export const BULK_DISCOUNT_TIERS: BulkTier[] = [
  { minUnits: 50, percent: 5, label: "50+ · 5% OFF" },
  { minUnits: 100, percent: 10, label: "100+ · 10% OFF" },
  { minUnits: 200, percent: 15, label: "200+ · 15% OFF" },
  { minUnits: 500, percent: 20, label: "500+ · 20% OFF" },
  { minUnits: 1000, percent: 25, label: "1000+ · 25% OFF" },
];

export function getActiveBulkTier(totalUnits: number): BulkTier | null {
  for (let i = BULK_DISCOUNT_TIERS.length - 1; i >= 0; i -= 1) {
    if (totalUnits >= BULK_DISCOUNT_TIERS[i].minUnits) {
      return BULK_DISCOUNT_TIERS[i];
    }
  }
  return null;
}

export function getNextBulkTier(totalUnits: number): BulkTier | null {
  for (const tier of BULK_DISCOUNT_TIERS) {
    if (totalUnits < tier.minUnits) {
      return tier;
    }
  }
  return null;
}

export function computeBulkDiscount(subtotal: number, totalUnits: number): number {
  const tier = getActiveBulkTier(totalUnits);
  if (!tier || subtotal <= 0) return 0;
  return Math.round(subtotal * (tier.percent / 100) * 100) / 100;
}
