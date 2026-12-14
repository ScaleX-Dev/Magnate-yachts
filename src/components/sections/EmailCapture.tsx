"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

export function EmailCapture() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || sending) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "notes", email }),
      });
      if (!res.ok) throw new Error("send failed");
      setSubmitted(true);
    } catch {
      setError("That didn't go through — please try again.");
    }
    setSending(false);
  };

  return (
    <section className="bg-[var(--color-ivory-dark)]">
      <div className="container-site py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-center">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-amber)] mb-4">
              Before you arrive — a small thing we send you.
            </p>
            <p className="text-sm text-[var(--color-navy)]/55 leading-relaxed max-w-sm">
              Port notes for whoever&apos;s at the helm. SIM cards, ATMs, and temple etiquette for everyone else. Sent two days ahead of your arrival window.
            </p>
          </div>

          <div>
            {submitted ? (
              <p className="text-[var(--color-amber)] font-medium text-sm">
                We&apos;ll send it across before your arrival window. Safe passage.
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="flex gap-2 flex-col sm:flex-row">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="flex-1 px-4 py-3 text-sm bg-white border border-[var(--color-ivory-dark)] text-[var(--color-navy)] placeholder:text-[var(--color-navy)]/35 focus:outline-none focus:border-[var(--color-navy)] transition-colors"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--color-navy)] text-white text-sm font-medium hover:bg-[var(--color-navy-dark)] disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  {sending ? "Sending…" : <>Send it across <ArrowRight size={14} /></>}
                </button>
              </form>
            )}
            {!submitted && error && (
              <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
