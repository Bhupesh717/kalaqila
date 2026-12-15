import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  computePromoDiscount,
  resolveShippingConfig,
  type PromoCodeRule,
} from "@/src/lib/store/catalog";
import {
  BULK_ITEMS_STORAGE_KEY,
  BULK_NOTES_STORAGE_KEY,
  computeBulkDiscount,
  getActiveBulkTier,
  normalizeBulkTiers,
} from "@/src/lib/store/bulk-order";
import {
  checkoutFormSchema,
  type CheckoutFieldErrors,
  type CheckoutFieldName,
} from "@/src/lib/store/checkout-validation";
import { useCart, type CartItem } from "@/components/storefront/cart-provider";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import {
  paymentApiService,
  type CheckoutInitiationResponse,
  type PaymentOrderSummary,
} from "@/src/lib/api/services/payment-service";
import { openRazorpayCheckout } from "@/src/lib/payments/razorpay";
import { fetchCustomerSession, getCustomerUser, type CustomerUser } from "@/src/lib/api/customer-auth";
import {
  storefrontApiService,
  type IndianStateOption,
} from "@/src/lib/api/services/storefront-service";
import { accountApiService } from "@/src/lib/api/services/account-service";
import {
  CheckoutApiError,
  createCheckoutOrder,
  fetchIndiaCitiesByState,
  lookupCheckoutPincode,
  validateCheckoutCoupon,
} from "@/src/lib/api/services/checkout-service";
import type { CompletedOrder } from "@/components/storefront/checkout/checkout-success-card";

export type CheckoutMode = "cart" | "buyNow" | "bulk";

export type UseCheckoutFormCallbacks = {
  onPaymentFailed?: (orderId: string, reason?: string) => void;
};

export function useCheckoutForm(
  mode: CheckoutMode,
  callbacks?: UseCheckoutFormCallbacks,
) {
  const isBuyNow = mode === "buyNow";
  const isBulk = mode === "bulk";
  const { items, selectedTotal, clearSelectedItems } = useCart();
  const { settings } = useSiteSettings();
  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);
  const [bulkItems, setBulkItems] = useState<CartItem[]>([]);
  const [bulkNotes, setBulkNotes] = useState<string>("");

  useEffect(() => {
    if (isBuyNow) {
      try {
        const stored = window.sessionStorage.getItem("kalaqila_buynow_item");
        if (!stored) return;
        const parsed = JSON.parse(stored) as CartItem;
        if (parsed?.product) setBuyNowItem(parsed);
      } catch {
        // ignore storage errors
      }
      return;
    }

    if (isBulk) {
      try {
        const stored = window.sessionStorage.getItem(BULK_ITEMS_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as CartItem[];
          if (Array.isArray(parsed)) {
            setBulkItems(parsed.filter((entry) => entry?.product && entry.quantity > 0));
          }
        }
        const storedNotes = window.sessionStorage.getItem(BULK_NOTES_STORAGE_KEY);
        if (storedNotes) setBulkNotes(storedNotes);
      } catch {
        // ignore storage errors
      }
    }
  }, [isBuyNow, isBulk]);

  const activeItems: CartItem[] = useMemo(() => {
    if (isBulk) return bulkItems;
    if (isBuyNow && buyNowItem) return [buyNowItem];
    return items.filter((i) => i.selected);
  }, [isBulk, bulkItems, isBuyNow, buyNowItem, items]);

  const activeSubtotal: number = useMemo(() => {
    if (isBulk) {
      return bulkItems.reduce(
        (sum, item) => sum + (item.unitPrice || item.product.price) * item.quantity,
        0,
      );
    }
    if (isBuyNow && buyNowItem) {
      return (buyNowItem.unitPrice || buyNowItem.product.price) * buyNowItem.quantity;
    }
    return selectedTotal;
  }, [isBulk, bulkItems, isBuyNow, buyNowItem, selectedTotal]);

  const totalUnits: number = useMemo(
    () => activeItems.reduce((sum, item) => sum + item.quantity, 0),
    [activeItems],
  );

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [stateCode, setStateCode] = useState("");
  const stateNameRef = useRef("");
  const [city, setCity] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [phone, setPhone] = useState("");

  const [states, setStates] = useState<IndianStateOption[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);

  const [lookingUpPin, setLookingUpPin] = useState(false);
  const [pinVerifiedInfo, setPinVerifiedInfo] = useState("");
  const [pinLookupError, setPinLookupError] = useState("");
  const [serverOrderError, setServerOrderError] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [validatingPromo, setValidatingPromo] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldErrors>({});

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoCodeRule | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null);
  const unpaidOrderIdRef = useRef<string | null>(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const pinLookupAbortRef = useRef<AbortController | null>(null);
  const onPaymentFailedRef = useRef(callbacks?.onPaymentFailed);
  onPaymentFailedRef.current = callbacks?.onPaymentFailed;

  useEffect(() => {
    let cancelled = false;
    storefrontApiService
      .getIndianStates()
      .then((list) => {
        if (!cancelled && list.length > 0) setStates(list);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => () => pinLookupAbortRef.current?.abort(), []);

  async function verifyPinCode(nextPin: string) {
    pinLookupAbortRef.current?.abort();

    if (nextPin.length !== 6) {
      setPinVerifiedInfo("");
      setPinLookupError("");
      setLookingUpPin(false);
      return;
    }

    if (!/^[1-9][0-9]{5}$/.test(nextPin)) {
      setPinVerifiedInfo("");
      setPinLookupError("PIN code must be 6 digits and cannot start with 0.");
      setLookingUpPin(false);
      return;
    }

    const controller = new AbortController();
    pinLookupAbortRef.current = controller;
    setLookingUpPin(true);
    setPinLookupError("");
    setPinVerifiedInfo("");

    try {
      const matched = await lookupCheckoutPincode(nextPin, controller.signal);
      if (controller.signal.aborted) return;

      if (matched.stateCode) {
        setStateCode(matched.stateCode);
        stateNameRef.current = matched.stateName;
      }
      if (matched.cities?.length > 0) setCities(matched.cities);
      if (matched.city) setCity(matched.city);
      setPinVerifiedInfo(
        matched.office
          ? `${matched.office}, ${matched.stateName}`
          : `${matched.city}, ${matched.stateName}`,
      );
      setFieldErrors((prev) => ({
        ...prev,
        pinCode: undefined,
        stateCode: undefined,
        stateName: undefined,
        city: undefined,
      }));
    } catch (error) {
      if (controller.signal.aborted) return;
      setPinVerifiedInfo("");
      setPinLookupError(
        error instanceof Error ? error.message : "Could not verify PIN code.",
      );
    } finally {
      if (!controller.signal.aborted) setLookingUpPin(false);
    }
  }

  // Auto-prefill details for signed-in customers
  useEffect(() => {
    let active = true;
    const cachedUser = getCustomerUser();

    const applyUserBasics = (resolvedUser: CustomerUser) => {
      if (resolvedUser.name) setFullName((prev) => prev || resolvedUser.name);
      if (resolvedUser.email) setEmail((prev) => prev || resolvedUser.email || "");
      if (resolvedUser.phone) setPhone((prev) => prev || resolvedUser.phone || "");
    };

    if (cachedUser) {
      Promise.resolve().then(() => {
        if (active) applyUserBasics(cachedUser);
      });
    }

    fetchCustomerSession()
      .then((session) => {
        if (!active || !session.authenticated || !session.user) return;
        applyUserBasics(session.user);
        return accountApiService.getAddresses().then((addrs) => {
          if (!active) return;
          const defaultAddr = addrs.find((a) => a.isDefault) || addrs[0];
          if (!defaultAddr) return;
          if (defaultAddr.addressLine) setAddress((prev) => prev || defaultAddr.addressLine || "");
          if (defaultAddr.city) setCity((prev) => prev || defaultAddr.city || "");
          if (defaultAddr.stateName && !stateNameRef.current) {
            stateNameRef.current = defaultAddr.stateName;
          }
          if (defaultAddr.stateCode) setStateCode((prev) => prev || defaultAddr.stateCode || "");
          if (defaultAddr.phone) setPhone((prev) => prev || defaultAddr.phone || "");
          if (defaultAddr.pincode) {
            setPinCode((prev) => prev || defaultAddr.pincode || "");
            if (/^[1-9][0-9]{5}$/.test(defaultAddr.pincode)) {
              void verifyPinCode(defaultAddr.pincode);
            }
          }
        });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  async function handleStateChange(nextCode: string) {
    const selectedState = states.find((item) => item.code === nextCode);
    setStateCode(nextCode);
    stateNameRef.current = selectedState?.name ?? "";
    setCity("");
    setCities([]);
    setFieldErrors((prev) => ({
      ...prev,
      stateCode: undefined,
      stateName: undefined,
      city: undefined,
    }));
    if (!nextCode) return;

    setLoadingCities(true);
    try {
      setCities(await fetchIndiaCitiesByState(nextCode));
    } catch {
      // Ignore network errors cleanly
    } finally {
      setLoadingCities(false);
    }
  }

  function validateSingleField(name: CheckoutFieldName, overrideValue?: string) {
    const candidate = {
      fullName,
      email,
      address,
      stateCode,
      stateName: stateNameRef.current,
      city,
      pinCode,
      phone,
      ...(overrideValue !== undefined ? { [name]: overrideValue } : {}),
    };
    const parsed = checkoutFormSchema.safeParse(candidate);
    if (parsed.success) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
      return;
    }
    const matchingIssue = parsed.error.issues.find((issue) => issue.path[0] === name);
    setFieldErrors((prev) => ({ ...prev, [name]: matchingIssue?.message }));
  }

  const bulkTiers = useMemo(
    () => normalizeBulkTiers(settings.bulk_discount_tiers),
    [settings.bulk_discount_tiers],
  );
  const activeBulkTier = isBulk ? getActiveBulkTier(totalUnits, bulkTiers) : null;
  const bulkDiscount = isBulk ? computeBulkDiscount(activeSubtotal, totalUnits, bulkTiers) : 0;
  const afterBulkSubtotal = Math.max(0, activeSubtotal - bulkDiscount);
  const discount = computePromoDiscount(afterBulkSubtotal, appliedPromo);
  const discountedSubtotal = Math.max(0, afterBulkSubtotal - discount);
  const { freeThreshold, standardFee } = resolveShippingConfig(settings);
  const shippingFee =
    activeSubtotal === 0 || discountedSubtotal >= freeThreshold
      ? 0
      : standardFee;
  const grandTotal = discountedSubtotal + shippingFee;

  async function applyPromoCode() {
    const normalized = promoInput.trim().toUpperCase();
    if (!normalized) {
      setAppliedPromo(null);
      setPromoFeedback(null);
      return;
    }
    setValidatingPromo(true);
    setPromoFeedback(null);
    try {
      const result = await validateCheckoutCoupon(normalized, afterBulkSubtotal);
      if (!result.ok || !result.coupon) {
        setAppliedPromo(null);
        setPromoFeedback({ ok: false, message: result.message });
        return;
      }
      setAppliedPromo({
        code: result.coupon.code,
        type: result.coupon.discountType === "fixed" ? "fixed" : "percentage",
        value: result.coupon.discountValue,
        label: result.coupon.label || `${result.coupon.discountValue}% off offer`,
        active: true,
      });
      setPromoFeedback({ ok: true, message: result.message });
    } catch {
      setPromoFeedback({
        ok: false,
        message: "Unable to validate coupon with server right now.",
      });
    } finally {
      setValidatingPromo(false);
    }
  }

  function handlePaymentConfirmed(order: PaymentOrderSummary) {
    setVerifyingPayment(false);
    unpaidOrderIdRef.current = null;
    setCompletedOrder({
      reference: order.reference || `KQ-${order.id}`,
      orderType: order.orderType || (isBulk ? "bulk" : "retail"),
      customerName: order.customerName,
      city: order.city,
      stateName: order.stateName,
      pinCode: order.pinCode,
      paymentMethod: order.paymentMethod || "Razorpay",
      items: activeItems,
      subtotal: order.subtotal,
      bulkDiscount: order.bulkDiscount ?? bulkDiscount,
      discount: order.discount,
      shipping: order.shipping,
      total: order.total,
    });
    if (isBulk) {
      try {
        window.sessionStorage.removeItem(BULK_ITEMS_STORAGE_KEY);
        window.sessionStorage.removeItem(BULK_NOTES_STORAGE_KEY);
      } catch {
        // ignore
      }
    } else if (isBuyNow) {
      try {
        window.sessionStorage.removeItem("kalaqila_buynow_item");
      } catch {
        // ignore
      }
    } else {
      clearSelectedItems();
    }
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeItems.length) return;
    setServerOrderError("");

    const parsed = checkoutFormSchema.safeParse({
      fullName,
      email,
      address,
      stateCode,
      stateName: stateNameRef.current,
      city,
      pinCode,
      phone,
    });

    const nextErrors: CheckoutFieldErrors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as CheckoutFieldName | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
    }
    if (pinLookupError) nextErrors.pinCode = pinLookupError;

    if (Object.keys(nextErrors).length > 0 || !parsed.success) {
      setFieldErrors(nextErrors);
      event.currentTarget.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }

    if (!pinVerifiedInfo) {
      setLookingUpPin(true);
      try {
        await lookupCheckoutPincode(parsed.data.pinCode);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unable to verify PIN code right now.";
        setPinLookupError(msg);
        setFieldErrors((prev) => ({ ...prev, pinCode: msg }));
        return;
      } finally {
        setLookingUpPin(false);
      }
    }

    setSubmittingOrder(true);
    try {
      const initData: CheckoutInitiationResponse = unpaidOrderIdRef.current
        ? await paymentApiService.retryOrderPayment(unpaidOrderIdRef.current)
        : await createCheckoutOrder({
            ...parsed.data,
            orderType: isBulk ? "bulk" : "retail",
            notes: isBulk && bulkNotes.trim() ? bulkNotes.trim() : undefined,
            paymentMethod: "Razorpay",
            promoCode: appliedPromo?.code,
            items: activeItems.map((item) => ({
              id: item.product.id,
              name: item.product.name,
              price: item.unitPrice ?? item.product.price,
              quantity: item.quantity,
              size: item.size,
              color: item.color || "Standard",
              sku: item.sku,
              variant_id: item.variantId,
              image: item.product.image,
            })),
          });

      const order = initData.order;
      unpaidOrderIdRef.current = order.id;

      if (order.paymentStatus === "paid") {
        handlePaymentConfirmed(order);
        return;
      }

      if (!initData.keyId || !initData.razorpayOrderId) {
        throw new Error("Unable to initialize Razorpay checkout. Please try again.");
      }

      const razorpayOrderId = initData.razorpayOrderId;

      await openRazorpayCheckout({
        keyId: initData.keyId,
        razorpayOrderId,
        amount: initData.amount ?? Math.round(order.total * 100),
        currency: initData.currency || "INR",
        brandName: settings.brand_name || "Kala Qila",
        description: `Order ${order.reference || `#KQ-${order.id}`}`,
        prefill: {
          name: order.customerName || parsed.data.fullName,
          email: order.customerEmail || parsed.data.email,
          contact: order.customerPhone || parsed.data.phone,
        },
        notes: {
          order_id: order.id,
          order_reference: order.reference || `#KQ-${order.id}`,
        },
        onSuccess: async (rzpResponse) => {
          setVerifyingPayment(true);
          setServerOrderError("");
          try {
            const verified = await paymentApiService.verifyRazorpayPayment({
              razorpay_order_id: rzpResponse.razorpay_order_id,
              razorpay_payment_id: rzpResponse.razorpay_payment_id,
              razorpay_signature: rzpResponse.razorpay_signature,
            });
            handlePaymentConfirmed(verified.order || order);
          } catch (verifyErr) {
            setVerifyingPayment(false);
            setServerOrderError(
              verifyErr instanceof Error
                ? verifyErr.message
                : "Payment verification failed. Please contact support with your order reference.",
            );
          }
        },
        onFailed: async (reason) => {
          await paymentApiService
            .reportRazorpayFailure({
              order_id: order.id,
              razorpay_order_id: razorpayOrderId,
              reason,
            })
            .catch(() => {});

          if (onPaymentFailedRef.current) {
            onPaymentFailedRef.current(order.id, reason);
          } else {
            setServerOrderError(reason || "Payment failed. Please try again.");
          }
        },
        onDismiss: () => {
          void paymentApiService
            .reportRazorpayFailure({
              order_id: order.id,
              razorpay_order_id: razorpayOrderId,
              reason: "Payment cancelled by customer",
            })
            .catch(() => {});
          setServerOrderError(
            "Payment cancelled. Click Pay & Place Order whenever you are ready to retry.",
          );
        },
      });
    } catch (err) {
      if (err instanceof CheckoutApiError && err.fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      setServerOrderError(
        err instanceof Error
          ? err.message
          : "Unable to initiate payment. Please try again.",
      );
    } finally {
      setSubmittingOrder(false);
    }
  }

  return {
    activeItems,
    activeSubtotal,
    totalUnits,
    bulkTierPercent: activeBulkTier?.percent ?? 0,
    bulkDiscount,
    bulkNotes,
    fullName,
    setFullName,
    email,
    setEmail,
    address,
    setAddress,
    stateCode,
    city,
    setCity,
    pinCode,
    setPinCode,
    phone,
    setPhone,
    states,
    cities,
    loadingCities,
    lookingUpPin,
    pinVerifiedInfo,
    pinLookupError,
    serverOrderError,
    setServerOrderError,
    submittingOrder,
    validatingPromo,
    fieldErrors,
    promoInput,
    setPromoInput,
    appliedPromo,
    promoFeedback,
    discount,
    shippingFee,
    grandTotal,
    completedOrder,
    verifyingPayment,
    verifyPinCode,
    handleStateChange,
    validateSingleField,
    applyPromoCode,
    handlePaymentConfirmed,
    submitOrder,
  };
}
