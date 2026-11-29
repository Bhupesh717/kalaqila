"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { type StoreProduct } from "@/src/lib/store/catalog";
import { productApiService } from "@/src/lib/api/services/product-service";
import { CartDrawer } from "@/components/storefront/cart-drawer";
import {
  CART_STORAGE_KEY,
  WISHLIST_STORAGE_KEY,
  getCartLineKey,
  readStoredCartLines,
  readStoredWishlist,
  resolveVariantSelection,
  type CartLine,
  type CartVariantInfo,
} from "@/src/lib/utils/cart-storage";

export type { CartLine, CartVariantInfo };

export type CartItem = CartLine & {
  lineKey: string;
  product: StoreProduct;
  unitPrice: number;
};

type CartContextValue = {
  lines: CartLine[];
  items: CartItem[];
  count: number;
  selectedTotal: number;
  wishlist: string[];
  wishlistCount: number;
  isHydrated: boolean;
  addItem: (
    productId: string,
    quantity?: number,
    variantOrSize?: string | CartVariantInfo,
  ) => void;
  setQuantity: (
    productId: string,
    size: string,
    quantity: number,
    color?: string,
  ) => void;
  removeItem: (productId: string, size: string, color?: string) => void;
  toggleSelected: (productId: string, size: string, color?: string) => void;
  toggleAllSelected: (selected: boolean) => void;
  clearSelectedItems: () => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside StorefrontProvider");
  return value;
}

export function StorefrontProvider({ children }: { children: ReactNode }) {
  const [catalogProducts, setCatalogProducts] = useState<StoreProduct[]>([]);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    productApiService
      .list()
      .then((liveProducts) => {
        const list = Array.isArray(liveProducts) ? liveProducts : [];
        setCatalogProducts(list);
        try {
          setLines(readStoredCartLines(list));
          setWishlist(readStoredWishlist(list));
        } catch {
          // Ignore malformed storage entries
        } finally {
          setIsHydrated(true);
        }
      })
      .catch(() => setIsHydrated(true));
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore storage quota errors
    }
  }, [lines, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist, isHydrated]);

  const items = useMemo<CartItem[]>(
    () =>
      lines.flatMap((line) => {
        const product = catalogProducts.find((item) => item.id === line.productId);
        if (!product) return [];
        const unitPrice =
          typeof line.price === "number" && line.price > 0 ? line.price : product.price;
        return [
          {
            ...line,
            lineKey: getCartLineKey(line.productId, line.size, line.color),
            product,
            unitPrice,
          },
        ];
      }),
    [lines, catalogProducts],
  );

  const addItem = useCallback(
    (productId: string, quantity = 1, variantOrSize?: string | CartVariantInfo) => {
      const product = catalogProducts.find((item) => item.id === productId);
      if (!product || product.stock <= 0) return;

      const resolved = resolveVariantSelection(product, variantOrSize);
      setLines((current) => {
        const existing = current.find(
          (l) => l.productId === productId && l.size === resolved.size && l.color === resolved.color,
        );
        if (existing) {
          return current.map((l) =>
            l.productId === productId && l.size === resolved.size && l.color === resolved.color
              ? { ...l, quantity: Math.min(l.quantity + quantity, resolved.maxStock) }
              : l,
          );
        }
        return [
          ...current,
          {
            productId,
            size: resolved.size,
            color: resolved.color,
            sku: resolved.sku,
            variantId: resolved.variantId,
            price: resolved.price,
            quantity: Math.max(1, Math.min(quantity, resolved.maxStock)),
            selected: true,
          },
        ];
      });
    },
    [catalogProducts],
  );

  const setQuantity = useCallback(
    (productId: string, size: string, quantity: number, color?: string) => {
      const maxStock = catalogProducts.find((item) => item.id === productId)?.stock ?? 99;
      setLines((current) =>
        current.map((l) =>
          l.productId === productId && l.size === size && l.color === color
            ? { ...l, quantity: Math.max(1, Math.min(quantity, maxStock)) }
            : l,
        ),
      );
    },
    [catalogProducts],
  );

  const removeItem = useCallback((productId: string, size: string, color?: string) => {
    setLines((current) =>
      current.filter(
        (l) => !(l.productId === productId && l.size === size && l.color === color),
      ),
    );
  }, []);

  const toggleSelected = useCallback((productId: string, size: string, color?: string) => {
    setLines((current) =>
      current.map((l) =>
        l.productId === productId && l.size === size && l.color === color
          ? { ...l, selected: !l.selected }
          : l,
      ),
    );
  }, []);

  const toggleAllSelected = useCallback(
    (selected: boolean) => setLines((current) => current.map((l) => ({ ...l, selected }))),
    [],
  );

  const clearSelectedItems = useCallback(
    () => setLines((current) => current.filter((l) => !l.selected)),
    [],
  );
  const clearCart = useCallback(() => setLines([]), []);
  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  }, []);
  const isWishlisted = useCallback((id: string) => wishlist.includes(id), [wishlist]);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const count = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const selectedTotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (item.selected ? item.unitPrice * item.quantity : 0),
        0,
      ),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      items,
      count,
      selectedTotal,
      wishlist,
      wishlistCount: wishlist.length,
      isHydrated,
      addItem,
      setQuantity,
      removeItem,
      toggleSelected,
      toggleAllSelected,
      clearSelectedItems,
      clearCart,
      toggleWishlist,
      isWishlisted,
      openCart,
      closeCart,
    }),
    [
      lines,
      items,
      count,
      selectedTotal,
      wishlist,
      isHydrated,
      addItem,
      setQuantity,
      removeItem,
      toggleSelected,
      toggleAllSelected,
      clearSelectedItems,
      clearCart,
      toggleWishlist,
      isWishlisted,
      openCart,
      closeCart,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer
        open={isOpen}
        items={items}
        selectedTotal={selectedTotal}
        setQuantity={setQuantity}
        removeItem={removeItem}
        toggleSelected={toggleSelected}
        closeCart={closeCart}
      />
    </CartContext.Provider>
  );
}
