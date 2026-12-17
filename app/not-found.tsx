import Link from "next/link";
import "./globals.css";

// Requests outside any locale (rare: the proxy prefixes paths). Plain, accessible, no JS needed.
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <main className="site-container py-24">
          <p className="t-eyebrow text-saddle">404</p>
          <h1 className="t-h2 mt-4">We couldn&apos;t find that page.</h1>
          <p className="mt-6">
            <Link className="link-underline" href="/en">Go to the home page</Link> ·{" "}
            <Link className="link-underline" href="/es" lang="es">Español</Link> ·{" "}
            <Link className="link-underline" href="/zh-CN" lang="zh-CN">简体中文</Link>
          </p>
        </main>
      </body>
    </html>
  );
}
