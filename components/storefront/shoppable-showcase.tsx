"use client";

export function ShoppableShowcase() {
  return (
    <section
      aria-label="Kala Qila showcase video"
      className="container mx-auto px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="relative aspect-video max-h-[78vh] w-full overflow-hidden rounded-2xl border border-border bg-secondary shadow-sm">
        <video
          src="/kalaqila.mp4"
          poster="/home/home-intro.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 size-full object-cover"
        />
      </div>
    </section>
  );
}
