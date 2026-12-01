"use client";

import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";

/**
 * Route-segment error boundary: something threw inside a page. The
 * message itself is never rendered (it can carry internals) — only the
 * digest that GitHub/Vercel logs can correlate with, plus a way out.
 */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-[60vh] place-items-center py-20">
      <Container size="narrow">
        <div className="text-center">
          <p className="text-label text-arena-mist">Arena malfunction</p>
          <h1 className="mt-2 text-display-xl uppercase">Something broke</h1>
          <p className="mx-auto mt-4 max-w-md text-body-lg text-arena-mist">
            An unexpected error interrupted this page. The match isn&rsquo;t over
            — try again, or head back to the arena floor.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={reset} className={buttonStyles({ variant: "primary", size: "lg" })}>
              Try again
            </button>
            <Link href="/" className={buttonStyles({ variant: "secondary", size: "lg" })}>
              Back home
            </Link>
          </div>
          {error.digest && (
            <p className="mt-6 text-caption text-arena-smoke">Error ref: {error.digest}</p>
          )}
        </div>
      </Container>
    </main>
  );
}
