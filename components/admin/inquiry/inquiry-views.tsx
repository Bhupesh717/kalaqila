"use client";

import {
  Check,
  Copy,
  Eye,
  Inbox,
  Loader2,
  Mail,
  Search,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type {
  ContactInquiry,
  InquiryCounts,
  NewsletterSubscriber,
  SubscriberCounts,
} from "@/src/lib/api/services/inquiry-service";

const INQUIRY_BADGE_COLORS: Record<string, string> = {
  new: "bg-amber-50 text-amber-700 border-amber-200",
  read: "bg-sky-50 text-sky-700 border-sky-200",
  replied: "bg-emerald-50 text-emerald-800 border-emerald-200",
  archived: "bg-gray-100 text-gray-700 border-gray-200",
};

export function InquiriesTabView({
  inquiries,
  inquiryCounts,
  loadingInquiries,
  inquirySearch,
  inquiryStatusFilter,
  onStatusFilterChange,
  onSearchChange,
  onSearchSubmit,
  onViewInquiry,
  onDeleteInquiry,
}: {
  inquiries: ContactInquiry[];
  inquiryCounts: InquiryCounts;
  loadingInquiries: boolean;
  inquirySearch: string;
  inquiryStatusFilter: string;
  onStatusFilterChange: (st: string) => void;
  onSearchChange: (val: string) => void;
  onSearchSubmit: () => void;
  onViewInquiry: (inq: ContactInquiry) => void;
  onDeleteInquiry: (id: number) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Total Queries
          </span>
          <p className="mt-1 text-2xl font-bold text-primary">{inquiryCounts.total}</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-700">
            New / Unread
          </span>
          <p className="mt-1 text-2xl font-bold text-amber-900">{inquiryCounts.new}</p>
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-700">
            In Review / Read
          </span>
          <p className="mt-1 text-2xl font-bold text-sky-900">{inquiryCounts.read}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
            Replied / Resolved
          </span>
          <p className="mt-1 text-2xl font-bold text-emerald-900">{inquiryCounts.replied}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {["all", "new", "read", "replied"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => onStatusFilterChange(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                inquiryStatusFilter === st
                  ? "bg-accent text-white shadow-sm"
                  : "border border-border bg-white text-muted-foreground hover:bg-secondary"
              }`}
            >
              {st === "all" ? "All Statuses" : st}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
          className="relative w-full sm:w-72"
        >
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            aria-label="Search inquiries by name, email, or topic"
            value={inquirySearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, email, topic..."
            className="h-9 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-xs outline-none transition focus:border-accent"
          />
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
        {loadingInquiries ? (
          <div className="flex min-h-[240px] items-center justify-center">
            <Loader2 className="size-6 animate-spin text-accent" />
          </div>
        ) : inquiries.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground">
            <Inbox size={32} className="mx-auto text-muted-foreground/50" />
            <p className="mt-3 font-semibold text-primary">No contact inquiries found</p>
            <p className="mt-1">Inquiries submitted from the Contact Us page will show up here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-[10px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Topic / Subject</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {inquiries.map((inq) => (
                  <tr key={inq.id} className="transition hover:bg-secondary/20">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-primary">{inq.name}</p>
                      <p className="text-[11px] text-muted-foreground">{inq.email}</p>
                      {inq.phone && (
                        <p className="text-[10px] font-mono text-muted-foreground">+91 {inq.phone}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      {inq.subject || "General inquiry"}
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <p className="line-clamp-2 text-muted-foreground leading-relaxed">
                        {inq.message}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          INQUIRY_BADGE_COLORS[inq.status] ||
                          "bg-gray-50 text-gray-700 border-gray-200"
                        }`}
                      >
                        {inq.status === "new" && (
                          <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                        )}
                        {inq.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                      {inq.formattedDate || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewInquiry(inq)}
                          title="View inquiry details"
                          className="inline-flex items-center gap-1 rounded-md border border-border bg-white px-2.5 py-1 text-[11px] font-semibold text-primary transition hover:border-accent hover:text-accent"
                        >
                          <Eye size={12} /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteInquiry(inq.id)}
                          title="Delete inquiry"
                          className="rounded-md border border-border bg-white p-1 text-muted-foreground transition hover:border-red-200 hover:text-red-600"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function SubscribersTabView({
  subscribers,
  subscriberCounts,
  loadingSubscribers,
  subscriberSearch,
  copiedEmails,
  onSearchChange,
  onSearchSubmit,
  onCopyAllEmails,
  onDeleteSubscriber,
}: {
  subscribers: NewsletterSubscriber[];
  subscriberCounts: SubscriberCounts;
  loadingSubscribers: boolean;
  subscriberSearch: string;
  copiedEmails: boolean;
  onSearchChange: (val: string) => void;
  onSearchSubmit: () => void;
  onCopyAllEmails: () => void;
  onDeleteSubscriber: (id: number) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Total Subscribers
          </span>
          <p className="mt-1 text-2xl font-bold text-primary">{subscriberCounts.total}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
            Active Subscribers
          </span>
          <p className="mt-1 text-2xl font-bold text-emerald-900">{subscriberCounts.active}</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Acquisition Channel
          </span>
          <p className="mt-1 text-xs font-semibold text-primary">Footer Newsletter Bar (100%)</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
          className="relative w-full sm:w-72"
        >
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            aria-label="Search subscribers by email"
            value={subscriberSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search subscriber email..."
            className="h-9 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-xs outline-none transition focus:border-accent"
          />
        </form>

        <button
          type="button"
          onClick={onCopyAllEmails}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-accent/90"
        >
          {copiedEmails ? <Check size={14} /> : <Copy size={14} />}
          <span>{copiedEmails ? "Copied to Clipboard!" : "Copy All Subscriber Emails"}</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
        {loadingSubscribers ? (
          <div className="flex min-h-[240px] items-center justify-center">
            <Loader2 className="size-6 animate-spin text-accent" />
          </div>
        ) : subscribers.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground">
            <Users size={32} className="mx-auto text-muted-foreground/50" />
            <p className="mt-3 font-semibold text-primary">No newsletter subscribers yet</p>
            <p className="mt-1">
              Visitors subscribing via the website footer newsletter form will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-[10px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Subscriber Email</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Date Subscribed</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {subscribers.map((sub) => (
                  <tr key={sub.id} className="transition hover:bg-secondary/20">
                    <td className="px-4 py-3.5 font-semibold text-primary">{sub.email}</td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                        ● {sub.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground capitalize">
                      {sub.source ? sub.source.replace(/_/g, " ") : "Website Footer"}
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                      {sub.formattedDate || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onDeleteSubscriber(sub.id)}
                        title="Unsubscribe / Delete"
                        className="rounded-md border border-border bg-white p-1 text-muted-foreground transition hover:border-red-200 hover:text-red-600"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function InquiryDetailDialog({
  inquiry,
  adminNotesInput,
  savingNotes,
  onAdminNotesChange,
  onUpdateStatus,
  onSaveNotes,
  onClose,
}: {
  inquiry: ContactInquiry;
  adminNotesInput: string;
  savingNotes: boolean;
  onAdminNotesChange: (val: string) => void;
  onUpdateStatus: (id: number, status: string) => void;
  onSaveNotes: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 animate-in fade-in">
      <dialog
        open
        aria-modal="true"
        aria-labelledby="inquiry-modal-title"
        className="relative my-auto w-full max-w-2xl rounded-2xl border border-border bg-white p-6 shadow-2xl animate-in zoom-in-95"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
              Contact Inquiry #{inquiry.id}
            </span>
            <h3 id="inquiry-modal-title" className="font-serif text-xl font-bold text-primary">
              {inquiry.subject || "Customer Inquiry"}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close inquiry details"
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-primary"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-secondary/30 p-3.5 sm:grid-cols-3">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Sender
              </span>
              <p className="font-semibold text-primary">{inquiry.name}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Email Address
              </span>
              <a
                href={`mailto:${inquiry.email}?subject=Re: ${encodeURIComponent(inquiry.subject || "KiddieQuick Inquiry")}`}
                className="flex items-center gap-1 font-semibold text-accent hover:underline"
              >
                <Mail size={12} /> {inquiry.email}
              </a>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Phone / WhatsApp
              </span>
              {inquiry.phone ? (
                <div className="flex items-center gap-2">
                  <a href={`tel:${inquiry.phone}`} className="font-mono text-primary hover:text-accent">
                    +91 {inquiry.phone}
                  </a>
                  <a
                    href={`https://wa.me/91${inquiry.phone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-600 hover:text-emerald-700 font-semibold text-[10px]"
                  >
                    [WhatsApp]
                  </a>
                </div>
              ) : (
                <p className="text-muted-foreground">Not provided</p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-white p-4">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Inquiry Message:
            </span>
            <p className="mt-2 whitespace-pre-wrap leading-relaxed text-foreground">
              {inquiry.message}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="inquiry-modal-status"
                className="text-[11px] font-semibold text-muted-foreground"
              >
                Status:
              </label>
              <select
                id="inquiry-modal-status"
                value={inquiry.status}
                onChange={(e) => onUpdateStatus(inquiry.id, e.target.value)}
                className="h-8 rounded-lg border border-border bg-white px-2.5 text-xs font-semibold uppercase tracking-wider outline-none focus:border-accent"
              >
                <option value="new">New</option>
                <option value="read">In Review / Read</option>
                <option value="replied">Replied / Resolved</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <a
              href={`mailto:${inquiry.email}?subject=Re: ${encodeURIComponent(inquiry.subject || "KiddieQuick Inquiry")}`}
              onClick={() => onUpdateStatus(inquiry.id, "replied")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-accent/90"
            >
              <Send size={13} />
              <span>Reply via Email</span>
            </a>
          </div>

          <div className="border-t border-border pt-3">
            <label
              htmlFor="inquiry-admin-notes"
              className="text-[11px] font-semibold text-muted-foreground block"
            >
              Internal Admin Notes
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="inquiry-admin-notes"
                type="text"
                value={adminNotesInput}
                onChange={(e) => onAdminNotesChange(e.target.value)}
                placeholder="Add private note (e.g. Called customer, resolved size question)..."
                className="h-9 w-full rounded-lg border border-border bg-white px-3 text-xs outline-none focus:border-accent"
              />
              <button
                type="button"
                disabled={savingNotes}
                onClick={onSaveNotes}
                className="inline-flex shrink-0 items-center justify-center rounded-lg border border-border bg-secondary px-3 text-xs font-semibold hover:bg-accent hover:text-white transition"
              >
                {savingNotes ? "Saving..." : "Save Note"}
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
