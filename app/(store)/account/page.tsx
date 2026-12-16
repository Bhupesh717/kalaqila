"use client";

import { Suspense } from "react";
import Link from "next/link";
import { Loader2, LogOut, ShoppingBag, Truck, User } from "lucide-react";
import { AccountAuthGate } from "@/components/storefront/account/account-auth-gate";
import { AccountProfileTab } from "@/components/storefront/account/account-profile-tab";
import {
  AccountOrdersTab,
  CustomerCancelOrderDialog,
} from "@/components/storefront/account/account-orders-tab";
import { AccountTrackTab } from "@/components/storefront/account/account-track-tab";
import { useCustomerAccount, type AccountTabType } from "@/src/lib/hooks/use-customer-account";

function CustomerAccountContent() {
  const account = useCustomerAccount();

  if (account.isLoadingSession) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!account.isAuthenticated) {
    return <AccountAuthGate />;
  }

  const tabs: Array<{ id: AccountTabType; label: string; icon: typeof User }> = [
    { id: "profile", label: "Profile & Addresses", icon: User },
    { id: "orders", label: `My Orders (${account.orders.length})`, icon: ShoppingBag },
    { id: "track", label: "Live Order Tracking", icon: Truck },
  ];

  return (
    <main className="min-h-screen bg-background pb-20 pt-6 text-foreground">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <nav className="flex items-center gap-2 text-xs text-muted-foreground">
              <Link href="/" className="hover:text-accent">
                Home
              </Link>
              <span>/</span>
              <span className="text-foreground">My Account</span>
            </nav>
            <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              Hello, {account.user?.name || "Customer"}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Manage your personal details, order receipts, and live tracking.
            </p>
          </div>

          <button
            type="button"
            onClick={account.handleSignOut}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50/50 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2 border-b border-border pb-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => account.selectTab(id)}
              className={`inline-flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider transition ${
                account.activeTab === id
                  ? "border-accent text-accent"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {account.activeTab === "profile" && (
          <AccountProfileTab
            user={account.user}
            ordersCount={account.orders.length}
            editingProfile={account.editingProfile}
            nameInput={account.nameInput}
            phoneInput={account.phoneInput}
            savingProfile={account.savingProfile}
            profileMessage={account.profileMessage}
            addresses={account.addresses}
            loadingAddresses={account.loadingAddresses}
            showAddressForm={account.showAddressForm}
            savingAddress={account.savingAddress}
            newAddress={account.newAddress}
            onEditProfile={account.setEditingProfile}
            onNameInputChange={account.setNameInput}
            onPhoneInputChange={account.setPhoneInput}
            onSaveProfile={account.handleProfileSave}
            onShowAddressForm={account.setShowAddressForm}
            onNewAddressChange={account.setNewAddress}
            onSaveAddress={account.handleAddressSave}
          />
        )}

        {account.activeTab === "orders" && (
          <AccountOrdersTab
            orders={account.orders}
            loadingOrders={account.loadingOrders}
            expandedOrderId={account.expandedOrderId}
            cancelFeedback={account.cancelFeedback}
            onRefreshOrders={account.refreshOrders}
            onToggleExpand={(id) =>
              account.setExpandedOrderId(account.expandedOrderId === id ? null : id)
            }
            onTrackOrder={(ref) => {
              account.setTrackingReference(ref);
              account.selectTab("track");
              void account.performTracking(ref);
            }}
            onCancelOrder={account.requestCancelOrder}
          />
        )}

        {account.activeTab === "track" && (
          <AccountTrackTab
            trackingReference={account.trackingReference}
            trackingPhone={account.trackingPhone}
            trackingResult={account.trackingResult}
            trackingLoading={account.trackingLoading}
            trackingError={account.trackingError}
            canManageTrackedOrder={Boolean(
              account.trackingResult &&
                (account.orders.some((o) => o.id === account.trackingResult?.id) ||
                  (account.user?.email &&
                    account.trackingResult.customerEmail?.toLowerCase() ===
                      account.user.email.toLowerCase())),
            )}
            cancelFeedback={account.cancelFeedback}
            onTrackingReferenceChange={account.setTrackingReference}
            onTrackingPhoneChange={account.setTrackingPhone}
            onPerformTracking={() => void account.performTracking()}
            onCancelOrder={account.requestCancelOrder}
          />
        )}

        {account.cancelTargetOrder && (
          <CustomerCancelOrderDialog
            order={account.cancelTargetOrder}
            reason={account.cancelReason}
            busy={account.cancellingOrder}
            errorText={
              account.cancelFeedback?.type === "error"
                ? account.cancelFeedback.text
                : null
            }
            onReasonChange={account.setCancelReason}
            onClose={() => {
              if (!account.cancellingOrder) {
                account.setCancelTargetOrder(null);
              }
            }}
            onConfirm={() => void account.confirmCancelOrder()}
          />
        )}
      </div>
    </main>
  );
}

export default function CustomerAccountPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-accent" />
        </div>
      }
    >
      <CustomerAccountContent />
    </Suspense>
  );
}
