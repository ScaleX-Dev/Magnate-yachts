"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Mail, MapPin, MessageCircle, Radio } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const schema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Please enter a valid email address"),
  vessel: z.string().min(1, "Please enter your vessel name"),
  port: z.enum(["galle", "trincomalee", "unsure"]),
  arrivalWindow: z.string().min(3, "Please give us an approximate arrival window"),
  crewCount: z.string().min(1, "Please indicate crew count"),
  message: z.string().optional(),
  enquiryType: z.enum(["clearance", "trip", "both", "other"]),
});

type FormData = z.infer<typeof schema>;

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { enquiryType: "clearance" },
  });

  const [sendError, setSendError] = useState("");

  const onSubmit = async (data: FormData) => {
    setSendError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "contact", ...data }),
      });
      if (!res.ok) throw new Error("send failed");
      setSubmitted(true);
    } catch {
      setSendError("Sorry — your message didn't go through. Please try again, or email us directly at info@magnateyachts.com.");
    }
  };

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="bg-[var(--color-navy)]">
        <div className="container-site py-12 lg:py-16">
          <Reveal>
            <h1
              className="text-[clamp(2.25rem,6vw,4.5rem)] font-light text-white max-w-2xl leading-[1.1] mb-6"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Tell us your arrival window.{" "}
              <span className="italic text-white/40">Even a rough one.</span>
            </h1>
            <p
              className="text-[14.5px] text-white/40 max-w-md leading-relaxed"
              style={{ fontFamily: "var(--font-body)" }}
            >
              We&apos;ll reach out within 24 hours — usually much sooner.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── Form + sidebar ─────────────────────────────────────────────── */}
      <section className="bg-white">
        <div className="container-site py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">

          {/* Form */}
          <div className="lg:col-span-2">
            {submitted ? (
              <motion.div
                className="flex flex-col gap-5 py-8"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  <CheckCircle2 size={28} className="text-[var(--color-amber)]" />
                </motion.div>
                <h2
                  className="text-2xl font-semibold text-[var(--color-navy)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Got it — we&apos;ll be in touch.
                </h2>
                <p className="text-sm text-[var(--color-navy)]/55 leading-relaxed max-w-md">
                  Expect a reply within 24 hours. If your arrival window is within the next 48 hours, call us directly on VHF&nbsp;16 or WhatsApp.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">

                {/* Enquiry type */}
                <fieldset>
                  <legend className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-navy)]/45 mb-4" style={{ fontFamily: "var(--font-accent)" }}>
                    I&apos;m enquiring about
                  </legend>
                  <div className="flex flex-wrap gap-3">
                    {[
                      { value: "clearance", label: "Clearance" },
                      { value: "trip",      label: "A trip" },
                      { value: "both",      label: "Both" },
                      { value: "other",     label: "Something else" },
                    ].map(({ value, label }) => (
                      <label
                        key={value}
                        className="flex items-center gap-2 cursor-pointer px-3 py-1.5 -mx-3 -my-1.5 rounded-sm transition-colors duration-200 hover:bg-[var(--color-ivory)]"
                      >
                        <input
                          type="radio"
                          value={value}
                          {...register("enquiryType")}
                          className="accent-[var(--color-amber)] w-3.5 h-3.5"
                        />
                        <span className="text-sm text-[var(--color-navy)]">{label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {/* Name + email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Your name" error={errors.name?.message}>
                    <input {...register("name")} placeholder="Captain or crew" className={inputCls(!!errors.name)} />
                  </Field>
                  <Field label="Email address" error={errors.email?.message}>
                    <input {...register("email")} type="email" placeholder="you@yourboat.com" className={inputCls(!!errors.email)} />
                  </Field>
                </div>

                {/* Vessel + crew */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Vessel name" error={errors.vessel?.message}>
                    <input {...register("vessel")} placeholder="S/V …" className={inputCls(!!errors.vessel)} />
                  </Field>
                  <Field label="Number of crew and guests" error={errors.crewCount?.message}>
                    <input {...register("crewCount")} placeholder="e.g. 2 crew + 3 guests" className={inputCls(!!errors.crewCount)} />
                  </Field>
                </div>

                {/* Port */}
                <Field label="Entry port" error={errors.port?.message}>
                  <select {...register("port")} className={inputCls(!!errors.port)}>
                    <option value="">Select …</option>
                    <option value="galle">Galle (south coast)</option>
                    <option value="trincomalee">Trincomalee (east coast)</option>
                    <option value="unsure">Not sure yet</option>
                  </select>
                </Field>

                {/* Arrival window */}
                <Field
                  label="Approximate arrival window"
                  error={errors.arrivalWindow?.message}
                  hint="A rough date range is fine — e.g. 'mid-January 2026'"
                >
                  <input {...register("arrivalWindow")} placeholder="e.g. mid-January 2026, or 10–20 Feb" className={inputCls(!!errors.arrivalWindow)} />
                </Field>

                {/* Message */}
                <Field label="Anything else we should know?" optional>
                  <textarea
                    {...register("message")}
                    rows={4}
                    placeholder="Last port of call, specific requests, questions about the island…"
                    className={inputCls(false) + " resize-none"}
                  />
                </Field>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[var(--color-navy)] text-white text-sm font-medium hover:bg-[var(--color-navy-dark)] hover:shadow-[0_8px_20px_-6px_rgba(11,31,58,0.4)] hover:-translate-y-px active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none transition-all duration-300 self-start"
                >
                  {isSubmitting ? "Sending…" : "Send enquiry"}
                  {!isSubmitting && <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />}
                </button>

                {sendError && (
                  <p role="alert" className="text-sm text-red-600">{sendError}</p>
                )}
              </form>
            )}
          </div>

          {/* Sidebar */}
          <aside className="flex flex-col gap-7 lg:pl-5 lg:border-l lg:border-[var(--color-ivory-dark)]">
            <Reveal delay={0.1} y={16}>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-amber)] mb-5" style={{ fontFamily: "var(--font-accent)" }}>
                Other ways to reach us
              </p>
              <ul className="flex flex-col gap-4">
                <li className="flex gap-3 text-sm text-[var(--color-navy)]/65">
                  <MessageCircle size={14} className="text-[var(--color-amber)] shrink-0 mt-0.5" />
                  <span>
                    WhatsApp:{" "}
                    <a
                      href="https://wa.me/94769850115"
                      className="text-[var(--color-navy)] underline underline-offset-2 hover:text-[var(--color-amber)] transition-colors"
                    >
                      +94 76 985 0115
                    </a>
                  </span>
                </li>
                <li className="flex gap-3 text-sm text-[var(--color-navy)]/65">
                  <Radio size={14} className="text-[var(--color-amber)] shrink-0 mt-0.5" />
                  VHF Channel 16 on approach
                </li>
                <li className="flex gap-3 text-sm text-[var(--color-navy)]/65">
                  <Mail size={14} className="text-[var(--color-amber)] shrink-0 mt-0.5" />
                  <a
                    href="mailto:info@magnateyachts.com"
                    className="text-[var(--color-navy)] underline underline-offset-2 hover:text-[var(--color-amber)] transition-colors"
                  >
                    info@magnateyachts.com
                  </a>
                </li>
                <li className="flex gap-3 text-sm text-[var(--color-navy)]/65">
                  <MapPin size={14} className="text-[var(--color-amber)] shrink-0 mt-0.5" />
                  Galle and Trincomalee harbours
                </li>
              </ul>
            </Reveal>
            <Reveal delay={0.18} y={16} className="border-t border-[var(--color-ivory-dark)] pt-6">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-navy)]/35 mb-3" style={{ fontFamily: "var(--font-accent)" }}>
                Response time
              </p>
              <p className="text-sm text-[var(--color-navy)]/55 leading-relaxed">
                We reply to all enquiries within 24 hours — usually much sooner. If you&apos;re arriving within 48 hours, please WhatsApp or call VHF&nbsp;16 directly.
              </p>
            </Reveal>
          </aside>
        </div>
      </section>
    </>
  );
}

function inputCls(hasError: boolean) {
  return [
    "w-full px-4 py-3 text-sm rounded-xl bg-[var(--color-ivory)] border text-[var(--color-navy)] placeholder:text-[var(--color-navy)]/35 focus:outline-none focus:border-[var(--color-navy)] focus:shadow-[0_0_0_3px_rgba(11,31,58,0.08)] transition-all duration-200",
    hasError ? "border-red-400" : "border-[var(--color-ivory-dark)]",
  ].join(" ");
}

function Field({
  label,
  error,
  hint,
  optional,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[12px] font-medium text-[var(--color-navy)]">
        {label}
        {optional && <span className="text-[var(--color-navy)]/35 ml-1">(optional)</span>}
      </label>
      {children}
      {hint && !error && <p className="text-[11px] text-[var(--color-navy)]/40">{hint}</p>}
      {error && <p className="text-[11px] text-red-500">{error}</p>}
    </div>
  );
}
