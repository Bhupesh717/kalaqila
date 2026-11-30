"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-shell";
import { UpiQrPaymentModal } from "@/components/storefront/upi-qr-payment-modal";
import { CheckoutSuccessCard } from "@/components/storefront/checkout/checkout-success-card";
import { CheckoutShippingForm } from "@/components/storefront/checkout/checkout-shipping-form";
import { CheckoutOrderSummary } from "@/components/storefront/checkout/checkout-order-summary";
import { useCheckoutForm } from "@/src/lib/hooks/use-checkout-form";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

function CheckoutEmptyState({
  isBuyNow,
  isBulk,
}: {
  isBuyNow: boolean;
  isBulk: boolean;
}) {
  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-dashed border-input bg-white p-8 text-center">
      <h2 className="font-serif text-2xl">
        {isBulk
          ? "No bulk order items selected"
          : isBuyNow
            ? "No Buy Now item selected"
            : "Your cart is empty"}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {isBulk
          ? "Open any product, click Order in Bulk, and select quantities across variants to checkout."
          : isBuyNow
            ? "Please choose a product and click Buy Now, or browse our collection."
            : "Add an item before continuing to checkout."}
      </p>
      <Link
        href="/collection"
        className="mt-5 inline-block rounded-lg bg-primary px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-white"
      >
        Explore the collection
      </Link>
    </div>
  );
}

function CheckoutForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isBulk = searchParams.get("bulk") === "1";
  const isBuyNow = !isBulk && searchParams.get("buyNow") === "1";
  const checkoutMode = isBulk ? "bulk" : isBuyNow ? "buyNow" : "cart";
  const form = useCheckoutForm(checkoutMode);
  const { settings } = useSiteSettings();

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <PageIntro
        eyebrow={`${settings.brand_name || "Kala Qila"} · Secure Checkout`}
        title={form.completedOrder ? "Thank you" : "A few details"}
        copy={
          form.completedOrder
            ? "Your UPI payment is confirmed and your order is being prepared for dispatch."
            : "Enter your delivery details and complete payment securely via UPI / QR."
        }
      />
      <div className="container mx-auto px-4 py-8 sm:px-6 sm:py-12">
        {form.completedOrder ? (
          <CheckoutSuccessCard completedOrder={form.completedOrder} />
        ) : form.activeItems.length ? (
          <form
            noValidate
            onSubmit={form.submitOrder}
            className="grid gap-8 lg:grid-cols-[1fr_360px]"
          >
            <CheckoutShippingForm
              fullName={form.fullName}
              email={form.email}
              address={form.address}
              pinCode={form.pinCode}
              stateCode={form.stateCode}
              city={form.city}
              phone={form.phone}
              states={form.states}
              cities={form.cities}
              loadingCities={form.loadingCities}
              lookingUpPin={form.lookingUpPin}
              pinVerifiedInfo={form.pinVerifiedInfo}
              pinLookupError={form.pinLookupError}
              fieldErrors={form.fieldErrors}
              onFullNameChange={form.setFullName}
              onEmailChange={form.setEmail}
              onAddressChange={form.setAddress}
              onPinCodeChange={(digits) => {
                form.setPinCode(digits);
                void form.verifyPinCode(digits);
              }}
              onStateChange={form.handleStateChange}
              onCityChange={form.setCity}
              onPhoneChange={form.setPhone}
              onValidateField={form.validateSingleField}
            />
            <CheckoutOrderSummary
              isBuyNow={isBuyNow}
              isBulk={isBulk}
              totalUnits={form.totalUnits}
              bulkTierPercent={form.bulkTierPercent}
              bulkDiscount={form.bulkDiscount}
              bulkNotes={form.bulkNotes}
              activeItems={form.activeItems}
              activeSubtotal={form.activeSubtotal}
              discount={form.discount}
              shippingFee={form.shippingFee}
              grandTotal={form.grandTotal}
              promoInput={form.promoInput}
              appliedPromo={form.appliedPromo}
              promoFeedback={form.promoFeedback}
              validatingPromo={form.validatingPromo}
              serverOrderError={form.serverOrderError}
              lookingUpPin={form.lookingUpPin}
              submittingOrder={form.submittingOrder}
              onPromoInputChange={form.setPromoInput}
              onApplyPromo={form.applyPromoCode}
            />
          </form>
        ) : (
          <CheckoutEmptyState isBuyNow={isBuyNow} isBulk={isBulk} />
        )}
      </div>

      {form.pendingPayment && (
        <UpiQrPaymentModal
          open
          upiIntentUrl={form.pendingPayment.upiIntentUrl}
          custRefNum={form.pendingPayment.custRefNum}
          orderReference={form.pendingPayment.orderReference}
          amount={form.pendingPayment.amount}
          onPaid={(status) =>
            form.handlePaymentConfirmed(
              status.order || form.pendingPayment!.orderPayload,
            )
          }
          onFailed={(status) => {
            const fallbackId = form.pendingPayment?.orderPayload.id || "";
            form.setPendingPayment(null);
            router.push(
              `/payment-failed?order_id=${encodeURIComponent(status.orderId || fallbackId)}`,
            );
          }}
          onCancel={() => {
            form.setPendingPayment(null);
            form.setServerOrderError(
              "Payment cancelled. Click Pay & Place Order to generate a fresh UPI QR.",
            );
          }}
        />
      )}

      <SiteFooter />
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background">
          <SiteHeader />
          <div className="container mx-auto px-4 py-16 text-center text-sm text-muted-foreground">
            Loading checkout...
          </div>
          <SiteFooter />
        </div>
      }
    >
      <CheckoutForm />
    </Suspense>
  );
}
