"use client";

/**
 * Last-resort boundary: the root layout itself failed, so there is no
 * shell to reuse — this file renders its own html/body with inline
 * styles (design tokens and fonts are unavailable here by definition).
 */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          background: "#07070a",
          color: "#f4f5f7",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <p
            style={{
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#9aa0ac",
            }}
          >
            BATTLEXI
          </p>
          <h1 style={{ fontSize: "2rem", margin: "0.5rem 0 1rem" }}>
            Something went wrong
          </h1>
          <p style={{ color: "#9aa0ac", maxWidth: 420, margin: "0 auto 1.75rem" }}>
            The arena failed to load entirely. Reload to get back in.
          </p>
          <button
            onClick={reset}
            style={{
              background: "#f4f5f7",
              color: "#07070a",
              border: 0,
              padding: "0.75rem 1.5rem",
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
