export type ProductVariant = {
  id?: string
  sku?: string
  size: string
  color: string
  colorCode?: string
  price: number
  compareAtPrice?: number
  stock: number
  status?: string
}

export type StoreProduct = {
  id: string
  slug: string
  name: string
  category: string
  categorySlug: string
  subCategory?: string
  subCategorySlug?: string
  price: number
  compareAtPrice?: number
  currency?: string
  image: string
  images?: string[]
  tag: string
  description: string
  longDescription?: string
  fabric?: string
  stock: number
  variants?: ProductVariant[]
  colors?: string[]
  sizes?: string[]
  isFeatured?: boolean
  is_featured?: boolean
  status?: "active" | "inactive"
  available?: boolean
}

export type StoreCategory = {
  name: string
  slug: string
  image: string
  description: string
}

export type PromoCodeRule = {
  code: string
  type: "percentage" | "fixed"
  value: number
  label: string
  active: boolean
}

export const FREE_SHIPPING_THRESHOLD = 2000
export const STANDARD_SHIPPING_FEE = 150

export const AVAILABLE_PRODUCT_IMAGES = [
  { label: "Handloom Textiles", value: "/about/pillar-textile.jpg" },
  { label: "Heritage Silk Ensemble", value: "/hero-ethnic-wear.png" },
  { label: "Indian Handicrafts", value: "/about/pillar-handicraft.jpg" },
  { label: "D2C E-Commerce Bundle", value: "/home/home-intro.jpg" },
  { label: "Global Export Consignment", value: "/home/spotlight-export-it.jpg" },
  { label: "Enterprise IT & ERP Portal", value: "/about/pillar-trade-it.jpg" },
] as const

export const DEMO_PROMO_CODES: PromoCodeRule[] = []

export const categories: StoreCategory[] = []

export const products: StoreProduct[] = []

export function formatPrice(price: number) {
  return `Rs. ${Number(price || 0).toLocaleString("en-IN")}`
}

export function getProductBySlug(slug: string) {
  return products.find((item) => item.slug === slug)
}

export function getCategoryBySlug(slug: string) {
  return categories.find((item) => item.slug === slug)
}

export function getRelatedProducts(product: StoreProduct, limit = 4) {
  const sameCategory = products.filter(
    (item) => item.id !== product.id && item.categorySlug === product.categorySlug,
  )
  const others = products.filter(
    (item) => item.id !== product.id && item.categorySlug !== product.categorySlug,
  )
  return [...sameCategory, ...others].slice(0, limit)
}

export function computePromoDiscount(subtotal: number, rule: PromoCodeRule | null) {
  if (!rule || !rule.active || subtotal <= 0) return 0
  if (rule.type === "percentage") {
    return Math.round((subtotal * rule.value) / 100)
  }
  return Math.min(subtotal, rule.value)
}
