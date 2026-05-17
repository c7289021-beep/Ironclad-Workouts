import Link from "next/link";

export default function NextPlaceholderPage() {
  return (
    <main
      id="main-content"
      className="mx-auto max-w-2xl px-4 py-16 sm:px-6 motion-safe:animate-fade-in-up"
    >
      <h1 className="font-heading text-3xl font-bold uppercase tracking-tight text-foreground">
        Your workout flow is on the way
      </h1>
      <p className="mt-4 text-lg text-foreground-muted">
        This page is a placeholder after you submit your equipment profile. Soon this space will host your
        session builder and coaching cues tuned to what you selected.
      </p>
      <p className="mt-6">
        <Link
          href="/"
          className="font-heading font-semibold uppercase tracking-wide text-foreground underline-offset-4 transition hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          Back to equipment setup
        </Link>
      </p>
    </main>
  );
}
