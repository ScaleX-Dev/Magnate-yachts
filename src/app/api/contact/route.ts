import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { INBOX, createTransport, renderEmail } from "@/lib/mailer";

const contactSchema = z.object({
  kind: z.literal("contact"),
  name: z.string().trim().min(2).max(200),
  email: z.string().trim().email().max(320),
  vessel: z.string().trim().min(1).max(200),
  port: z.enum(["galle", "trincomalee", "unsure"]),
  arrivalWindow: z.string().trim().min(3).max(200),
  crewCount: z.string().trim().min(1).max(200),
  message: z.string().trim().max(5000).optional(),
  enquiryType: z.enum(["clearance", "trip", "both", "other"]),
});

const notesSchema = z.object({
  kind: z.literal("notes"),
  email: z.string().trim().email().max(320),
});

const bodySchema = z.discriminatedUnion("kind", [contactSchema, notesSchema]);

const PORTS = { galle: "Galle", trincomalee: "Trincomalee", unsure: "Not sure yet" } as const;
const TYPES = { clearance: "Clearance", trip: "A trip", both: "Clearance + trip", other: "Something else" } as const;

export async function POST(req: NextRequest) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid form data" }, { status: 400 });
  }
  const data = parsed.data;

  let subject: string;
  let html: string;

  if (data.kind === "contact") {
    subject = `[Contact] ${data.vessel} — ${TYPES[data.enquiryType]} · ${data.arrivalWindow}`;
    html = renderEmail("Contact Enquiry", data.vessel, [
      ["Enquiry", TYPES[data.enquiryType]],
      ["Name", data.name],
      ["Email", data.email],
      ["Vessel", data.vessel],
      ["Crew / guests", data.crewCount],
      ["Entry port", PORTS[data.port]],
      ["Arrival window", data.arrivalWindow],
      ["Message", data.message ?? ""],
    ]);
  } else {
    subject = `[Port notes] Signup — ${data.email}`;
    html = renderEmail("Port Notes Signup", "Send pre-arrival port notes", [
      ["Email", data.email],
    ]);
  }

  try {
    await createTransport().sendMail({
      from: `"Magnate Yachts" <${process.env.SMTP_USER}>`,
      to: INBOX,
      replyTo: data.email,
      subject,
      html,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact API]", err);
    return NextResponse.json({ ok: false, error: "Failed to send" }, { status: 500 });
  }
}
