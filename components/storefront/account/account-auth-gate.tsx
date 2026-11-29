import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";

export function AccountAuthGate() {
  return (
    <main className="container mx-auto px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent/10 text-accent">
          <Lock size={26} />
        </div>
        <h1 className="mt-5 font-serif text-2xl font-bold text-primary sm:text-3xl">
          Customer Sign In Required
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Please sign in to view your profile, manage saved delivery addresses,
          review order history, and track live shipments.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/login?redirect=/account"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-accent/90"
          >
            Sign In to Your Account <ArrowRight size={15} />
          </Link>
          <Link
            href="/collection"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-secondary"
          >
            Browse Collections
          </Link>
        </div>
      </div>
    </main>
  );
}
