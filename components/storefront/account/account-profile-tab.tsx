"use client";

import type { FormEvent } from "react";
import { Edit2, Loader2, Mail, MapPin, Phone, Plus, ShieldCheck, X } from "lucide-react";
import type { CustomerUser } from "@/src/lib/api/customer-auth";
import type { AccountAddress } from "@/src/lib/api/services/account-service";

const INR_NUMBER_FORMATTER = new Intl.NumberFormat("en-IN");

function formatInrNumber(amount: number): string {
  return INR_NUMBER_FORMATTER.format(amount);
}

export type NewAddressDraft = {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  stateName: string;
  pincode: string;
};

type AccountProfileTabProps = {
  user: CustomerUser | null;
  ordersCount: number;
  editingProfile: boolean;
  nameInput: string;
  phoneInput: string;
  savingProfile: boolean;
  profileMessage: { type: "success" | "error"; text: string } | null;
  addresses: AccountAddress[];
  loadingAddresses: boolean;
  showAddressForm: boolean;
  savingAddress: boolean;
  newAddress: NewAddressDraft;
  onEditProfile: (editing: boolean) => void;
  onNameInputChange: (val: string) => void;
  onPhoneInputChange: (val: string) => void;
  onSaveProfile: (e: FormEvent) => void;
  onShowAddressForm: (show: boolean) => void;
  onNewAddressChange: (next: NewAddressDraft) => void;
  onSaveAddress: (e: FormEvent) => void;
};

function ProfileDetailsCard({
  user,
  ordersCount,
  editingProfile,
  nameInput,
  phoneInput,
  savingProfile,
  profileMessage,
  onEditProfile,
  onNameInputChange,
  onPhoneInputChange,
  onSaveProfile,
}: Pick<
  AccountProfileTabProps,
  | "user"
  | "ordersCount"
  | "editingProfile"
  | "nameInput"
  | "phoneInput"
  | "savingProfile"
  | "profileMessage"
  | "onEditProfile"
  | "onNameInputChange"
  | "onPhoneInputChange"
  | "onSaveProfile"
>) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-full bg-accent text-lg font-bold text-white shadow-sm">
            {user?.name ? user.name.trim().charAt(0).toUpperCase() : "K"}
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-primary">
              Personal Information
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck size={13} /> Verified Customer
            </span>
          </div>
        </div>

        {!editingProfile && (
          <button
            type="button"
            onClick={() => onEditProfile(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary hover:text-accent"
          >
            <Edit2 size={13} /> Edit
          </button>
        )}
      </div>

      {profileMessage && (
        <div
          className={`mt-4 rounded-lg p-3 text-xs ${
            profileMessage.type === "success"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border border-red-200 bg-red-50 text-accent"
          }`}
        >
          {profileMessage.text}
        </div>
      )}

      {!editingProfile ? (
        <div className="mt-6 space-y-4 text-xs">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Full Name
            </span>
            <p className="mt-1 text-sm font-semibold text-primary">
              {user?.name || "Not provided"}
            </p>
          </div>

          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Email Address
            </span>
            <p className="mt-1 flex items-center gap-2 text-sm text-foreground">
              <Mail size={14} className="text-muted-foreground" />
              {user?.email}
            </p>
          </div>

          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Mobile Number
            </span>
            <p className="mt-1 flex items-center gap-2 text-sm text-foreground">
              <Phone size={14} className="text-muted-foreground" />
              {user?.phone ? `+91 ${user.phone}` : "No phone number added"}
            </p>
          </div>

          <div className="border-t border-border pt-4">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Account Status
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="rounded bg-secondary px-2.5 py-1 text-[11px] font-medium text-primary">
                Orders: {user?.totalOrders || ordersCount}
              </span>
              <span className="rounded bg-secondary px-2.5 py-1 text-[11px] font-medium text-primary">
                Total Spent: Rs. {formatInrNumber(user?.totalSpent || 0)}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={onSaveProfile} className="mt-6 space-y-4">
          <div>
            <label htmlFor="account-full-name" className="block text-xs font-medium text-foreground">
              Full Name
            </label>
            <input
              id="account-full-name"
              type="text"
              required
              value={nameInput}
              onChange={(e) => onNameInputChange(e.target.value)}
              placeholder="e.g. Riya Sharma"
              className="mt-1.5 h-10 w-full rounded-lg border border-border bg-white px-3 text-xs outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
            />
          </div>

          <div>
            <label htmlFor="account-email" className="block text-xs font-medium text-foreground">
              Email Address (Locked)
            </label>
            <input
              id="account-email"
              type="email"
              disabled
              value={user?.email || ""}
              className="mt-1.5 h-10 w-full rounded-lg border border-border bg-secondary/60 px-3 text-xs text-muted-foreground cursor-not-allowed"
            />
          </div>

          <div>
            <label htmlFor="account-phone" className="block text-xs font-medium text-foreground">
              Mobile Phone (10-digits)
            </label>
            <div className="mt-1.5 flex">
              <span className="inline-flex items-center rounded-l-lg border border-r-0 border-border bg-secondary px-3 text-xs text-muted-foreground">
                +91
              </span>
              <input
                id="account-phone"
                type="tel"
                maxLength={10}
                pattern="[6-9][0-9]{9}"
                value={phoneInput}
                onChange={(e) => onPhoneInputChange(e.target.value.replace(/\D/g, ""))}
                placeholder="9876543210"
                className="h-10 w-full rounded-r-lg border border-border bg-white px-3 text-xs outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-accent/90 disabled:opacity-60"
            >
              {savingProfile ? (
                <>
                  Saving <Loader2 size={13} className="animate-spin" />
                </>
              ) : (
                "Save Changes"
              )}
            </button>
            <button
              type="button"
              disabled={savingProfile}
              onClick={() => onEditProfile(false)}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-border px-4 text-xs font-semibold text-foreground hover:bg-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function AddAddressInlineForm({
  newAddress,
  savingAddress,
  onNewAddressChange,
  onClose,
  onSubmit,
}: {
  newAddress: NewAddressDraft;
  savingAddress: boolean;
  onNewAddressChange: (next: NewAddressDraft) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="mt-6 rounded-xl border border-accent/30 bg-accent/5 p-4 space-y-3.5"
    >
      <div className="flex items-center justify-between border-b border-accent/20 pb-2">
        <span className="text-xs font-bold text-primary">New Delivery Address</span>
        <button
          type="button"
          aria-label="Close address form"
          onClick={onClose}
          className="text-muted-foreground hover:text-accent"
        >
          <X size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="addr-full-name" className="text-[11px] font-medium text-foreground">
            Recipient Full Name
          </label>
          <input
            id="addr-full-name"
            type="text"
            required
            value={newAddress.fullName}
            onChange={(e) => onNewAddressChange({ ...newAddress, fullName: e.target.value })}
            placeholder="e.g. Riya Sharma"
            className="mt-1 h-9 w-full rounded border border-border bg-white px-2.5 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="addr-phone" className="text-[11px] font-medium text-foreground">
            Phone Number (10 digits)
          </label>
          <input
            id="addr-phone"
            type="tel"
            required
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            value={newAddress.phone}
            onChange={(e) =>
              onNewAddressChange({
                ...newAddress,
                phone: e.target.value.replace(/\D/g, ""),
              })
            }
            placeholder="9876543210"
            className="mt-1 h-9 w-full rounded border border-border bg-white px-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
      </div>

      <div>
        <label htmlFor="addr-line" className="text-[11px] font-medium text-foreground">
          Street Address &amp; Landmark
        </label>
        <textarea
          id="addr-line"
          required
          rows={2}
          value={newAddress.addressLine}
          onChange={(e) => onNewAddressChange({ ...newAddress, addressLine: e.target.value })}
          placeholder="Flat, House no., Building, Street, Area"
          className="mt-1 w-full rounded border border-border bg-white p-2 text-xs outline-none focus:border-accent"
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label htmlFor="addr-city" className="text-[11px] font-medium text-foreground">
            City
          </label>
          <input
            id="addr-city"
            type="text"
            required
            value={newAddress.city}
            onChange={(e) => onNewAddressChange({ ...newAddress, city: e.target.value })}
            placeholder="Jaipur"
            className="mt-1 h-9 w-full rounded border border-border bg-white px-2.5 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="addr-state" className="text-[11px] font-medium text-foreground">
            State
          </label>
          <input
            id="addr-state"
            type="text"
            required
            value={newAddress.stateName}
            onChange={(e) => onNewAddressChange({ ...newAddress, stateName: e.target.value })}
            placeholder="Rajasthan"
            className="mt-1 h-9 w-full rounded border border-border bg-white px-2.5 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="addr-pincode" className="text-[11px] font-medium text-foreground">
            Pincode (6 digits)
          </label>
          <input
            id="addr-pincode"
            type="text"
            required
            pattern="[1-9][0-9]{5}"
            maxLength={6}
            value={newAddress.pincode}
            onChange={(e) =>
              onNewAddressChange({
                ...newAddress,
                pincode: e.target.value.replace(/\D/g, ""),
              })
            }
            placeholder="302001"
            className="mt-1 h-9 w-full rounded border border-border bg-white px-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={savingAddress}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded bg-accent px-4 text-xs font-semibold text-white transition hover:bg-accent/90 disabled:opacity-60"
        >
          {savingAddress ? "Saving..." : "Save Delivery Address"}
        </button>
        <button
          type="button"
          disabled={savingAddress}
          onClick={onClose}
          className="h-9 rounded border border-border px-3 text-xs text-foreground hover:bg-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export function AccountProfileTab(props: AccountProfileTabProps) {
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
      <ProfileDetailsCard
        user={props.user}
        ordersCount={props.ordersCount}
        editingProfile={props.editingProfile}
        nameInput={props.nameInput}
        phoneInput={props.phoneInput}
        savingProfile={props.savingProfile}
        profileMessage={props.profileMessage}
        onEditProfile={props.onEditProfile}
        onNameInputChange={props.onNameInputChange}
        onPhoneInputChange={props.onPhoneInputChange}
        onSaveProfile={props.onSaveProfile}
      />

      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h2 className="font-serif text-lg font-bold text-primary">
              Saved Delivery Addresses
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Addresses saved for seamless 1-click checkout.
            </p>
          </div>

          {!props.showAddressForm && (
            <button
              type="button"
              onClick={() => props.onShowAddressForm(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
            >
              <Plus size={14} /> Add Address
            </button>
          )}
        </div>

        {props.showAddressForm && (
          <AddAddressInlineForm
            newAddress={props.newAddress}
            savingAddress={props.savingAddress}
            onNewAddressChange={props.onNewAddressChange}
            onClose={() => props.onShowAddressForm(false)}
            onSubmit={props.onSaveAddress}
          />
        )}

        <div className="mt-6 space-y-3">
          {props.loadingAddresses ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="size-6 animate-spin text-accent" />
            </div>
          ) : props.addresses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
              <MapPin className="mx-auto size-8 text-muted-foreground/60" />
              <p className="mt-2 font-medium text-foreground">No saved addresses yet</p>
              <p className="mt-1">
                Add your shipping address for quicker checkout on future orders.
              </p>
            </div>
          ) : (
            props.addresses.map((addr) => (
              <div
                key={addr.id}
                className="relative rounded-xl border border-border bg-secondary/30 p-4 text-xs transition hover:border-accent/40"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-primary">{addr.fullName}</span>
                  {addr.isDefault && (
                    <span className="rounded bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">
                      Default Address
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-muted-foreground">{addr.addressLine}</p>
                <p className="text-muted-foreground">
                  {addr.city}, {addr.stateName} - {addr.pincode}
                </p>
                <p className="mt-1 font-mono text-[11px] text-foreground">
                  Phone: +91 {addr.phone}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
