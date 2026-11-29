"use client";

import { useEffect, useState } from "react";
import { MessageSquare, RefreshCw, Users } from "lucide-react";
import {
  InquiriesTabView,
  InquiryDetailDialog,
  SubscribersTabView,
} from "@/components/admin/inquiry/inquiry-views";
import {
  inquiryApiService,
  type ContactInquiry,
  type InquiryCounts,
  type NewsletterSubscriber,
  type SubscriberCounts,
} from "@/src/lib/api/services/inquiry-service";

export function InquiryManager() {
  const [activeTab, setActiveTab] = useState<"inquiries" | "subscribers">("inquiries");

  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [inquiryCounts, setInquiryCounts] = useState<InquiryCounts>({
    total: 0,
    new: 0,
    read: 0,
    replied: 0,
  });
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [inquirySearch, setInquirySearch] = useState("");
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<string>("all");
  const [selectedInquiry, setSelectedInquiry] = useState<ContactInquiry | null>(null);
  const [adminNotesInput, setAdminNotesInput] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [subscriberCounts, setSubscriberCounts] = useState<SubscriberCounts>({
    total: 0,
    active: 0,
    unsubscribed: 0,
  });
  const [loadingSubscribers, setLoadingSubscribers] = useState(false);
  const [subscriberSearch, setSubscriberSearch] = useState("");
  const [copiedEmails, setCopiedEmails] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingInquiries(true);
    setLoadingSubscribers(true);

    inquiryApiService
      .listInquiries()
      .then((res) => {
        if (!active) return;
        setInquiries(res.items);
        if (res.counts) setInquiryCounts(res.counts);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingInquiries(false);
      });

    inquiryApiService
      .listSubscribers()
      .then((res) => {
        if (!active) return;
        setSubscribers(res.items);
        if (res.counts) setSubscriberCounts(res.counts);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingSubscribers(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function fetchInquiries(nextStatus = inquiryStatusFilter, nextQuery = inquirySearch) {
    setLoadingInquiries(true);
    inquiryApiService
      .listInquiries({ status: nextStatus, q: nextQuery })
      .then((res) => {
        setInquiries(res.items);
        if (res.counts) setInquiryCounts(res.counts);
      })
      .catch(() => {})
      .finally(() => setLoadingInquiries(false));
  }

  function fetchSubscribers(nextQuery = subscriberSearch) {
    setLoadingSubscribers(true);
    inquiryApiService
      .listSubscribers({ q: nextQuery })
      .then((res) => {
        setSubscribers(res.items);
        if (res.counts) setSubscriberCounts(res.counts);
      })
      .catch(() => {})
      .finally(() => setLoadingSubscribers(false));
  }

  async function handleUpdateStatus(id: number, newStatus: string) {
    try {
      await inquiryApiService.updateInquiry(id, { status: newStatus });
      const typed = newStatus as ContactInquiry["status"];
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: typed } : item)),
      );
      if (selectedInquiry?.id === id) {
        setSelectedInquiry({ ...selectedInquiry, status: typed });
      }
      fetchInquiries();
    } catch {
      alert("Failed to update status.");
    }
  }

  async function handleSaveNotes() {
    if (!selectedInquiry) return;
    setSavingNotes(true);
    try {
      const notes = adminNotesInput.trim();
      await inquiryApiService.updateInquiry(selectedInquiry.id, { admin_notes: notes });
      setSelectedInquiry({ ...selectedInquiry, admin_notes: notes });
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === selectedInquiry.id ? { ...item, admin_notes: notes } : item,
        ),
      );
      alert("Admin notes saved successfully.");
    } catch {
      alert("Could not save notes.");
    } finally {
      setSavingNotes(false);
    }
  }

  async function handleDeleteInquiry(id: number) {
    if (!confirm("Are you sure you want to permanently delete this inquiry?")) return;
    try {
      if (await inquiryApiService.deleteInquiry(id)) {
        setInquiries((prev) => prev.filter((i) => i.id !== id));
        if (selectedInquiry?.id === id) setSelectedInquiry(null);
        fetchInquiries();
      }
    } catch {
      alert("Failed to delete inquiry.");
    }
  }

  async function handleDeleteSubscriber(id: number) {
    if (!confirm("Are you sure you want to remove this subscriber?")) return;
    try {
      if (await inquiryApiService.deleteSubscriber(id)) {
        setSubscribers((prev) => prev.filter((s) => s.id !== id));
        fetchSubscribers();
      }
    } catch {
      alert("Failed to remove subscriber.");
    }
  }

  function handleCopyAllEmails() {
    const emails = subscribers.map((s) => s.email).filter(Boolean);
    if (emails.length === 0) return;
    navigator.clipboard.writeText(emails.join(", "));
    setCopiedEmails(true);
    setTimeout(() => setCopiedEmails(false), 3000);
  }

  function openDetailModal(inquiry: ContactInquiry) {
    setSelectedInquiry(inquiry);
    setAdminNotesInput(inquiry.admin_notes || "");
    if (inquiry.status === "new") handleUpdateStatus(inquiry.id, "read");
  }

  return (
    <section className="container mx-auto px-6 py-8 sm:px-8 lg:px-10 lg:py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-primary sm:text-3xl">
            Inquiries &amp; Newsletter Leads
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            View customer support inquiries from the contact form and audience leads from newsletter
            subscription.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            fetchInquiries();
            fetchSubscribers();
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-3.5 py-2 text-xs font-semibold text-foreground shadow-sm hover:bg-secondary"
        >
          <RefreshCw
            size={14}
            className={loadingInquiries || loadingSubscribers ? "animate-spin" : ""}
          />
          <span>Refresh Leads</span>
        </button>
      </div>

      <div className="flex gap-2 border-b border-border pb-1">
        <button
          type="button"
          onClick={() => setActiveTab("inquiries")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
            activeTab === "inquiries"
              ? "border-accent text-accent"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <MessageSquare size={15} />
          <span>Contact Queries ({inquiryCounts.total})</span>
          {inquiryCounts.new > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">
              {inquiryCounts.new}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("subscribers")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
            activeTab === "subscribers"
              ? "border-accent text-accent"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Users size={15} />
          <span>Newsletter Subscribers ({subscriberCounts.total})</span>
        </button>
      </div>

      {activeTab === "inquiries" && (
        <InquiriesTabView
          inquiries={inquiries}
          inquiryCounts={inquiryCounts}
          loadingInquiries={loadingInquiries}
          inquirySearch={inquirySearch}
          inquiryStatusFilter={inquiryStatusFilter}
          onStatusFilterChange={(st) => {
            setInquiryStatusFilter(st);
            fetchInquiries(st, inquirySearch);
          }}
          onSearchChange={setInquirySearch}
          onSearchSubmit={() => fetchInquiries()}
          onViewInquiry={openDetailModal}
          onDeleteInquiry={handleDeleteInquiry}
        />
      )}

      {activeTab === "subscribers" && (
        <SubscribersTabView
          subscribers={subscribers}
          subscriberCounts={subscriberCounts}
          loadingSubscribers={loadingSubscribers}
          subscriberSearch={subscriberSearch}
          copiedEmails={copiedEmails}
          onSearchChange={setSubscriberSearch}
          onSearchSubmit={() => fetchSubscribers()}
          onCopyAllEmails={handleCopyAllEmails}
          onDeleteSubscriber={handleDeleteSubscriber}
        />
      )}

      {selectedInquiry && (
        <InquiryDetailDialog
          inquiry={selectedInquiry}
          adminNotesInput={adminNotesInput}
          savingNotes={savingNotes}
          onAdminNotesChange={setAdminNotesInput}
          onUpdateStatus={handleUpdateStatus}
          onSaveNotes={handleSaveNotes}
          onClose={() => setSelectedInquiry(null)}
        />
      )}
    </section>
  );
}
