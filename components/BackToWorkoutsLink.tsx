"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function BackToWorkoutsLink() {
  const [href, setHref] = useState("/workout");

  useEffect(() => {
    setHref(window.localStorage.getItem("ironclad-last-workout-url") ?? "/workout");
  }, []);

  return (
    <Link
      href={href}
      className="mt-5 inline-block font-heading text-sm font-semibold uppercase tracking-wide text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
    >
      Back to workouts
    </Link>
  );
}
