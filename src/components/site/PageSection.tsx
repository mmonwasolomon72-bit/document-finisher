import type { ReactNode } from "react";

export function PageSection({
  image,
  eyebrow,
  title,
  intro,
  children,
}: {
  image: string;
  eyebrow: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section className="relative isolate min-h-[calc(100vh-4rem)] overflow-hidden">
      <img
        src={image}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-overlay via-overlay to-overlay-strong" />
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <p className="animate-rise text-sm font-semibold uppercase tracking-[0.25em] text-primary">{eyebrow}</p>
        <h1 className="animate-rise mt-3 font-display text-4xl font-bold sm:text-5xl">{title}</h1>
        {intro ? <p className="animate-rise mt-4 max-w-2xl text-lg text-muted-foreground">{intro}</p> : null}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

export function GlassCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-xl border border-border bg-glass p-6 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-glow ${className}`}
    >
      {children}
    </div>
  );
}
