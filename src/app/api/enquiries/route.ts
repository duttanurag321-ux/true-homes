import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { enquirySchema } from "@/lib/validation/lead";

/**
 * Public endpoint — accepts a lead from any enquiry form on the site.
 * Server-side validation always runs here regardless of client-side checks.
 * Inserts go through the anon client, protected by the RLS policy
 * "anyone can submit a lead" (insert-only — see 0002_rls_policies.sql).
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.data ? "Invalid input." : parsed.error.errors[0]?.message || "Invalid input." },
      { status: 422 }
    );
  }

  // Honeypot tripped — silently pretend success so bots don't learn anything.
  if (parsed.data.company_website) {
    return NextResponse.json({ ok: true });
  }

  const supabase = await createClient();
  const { error } = await supabase.from("leads").insert({
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    project_id: parsed.data.project_id || null,
    message: parsed.data.message || null,
    source: parsed.data.source,
    status: "new",
  });

  if (error) {
    console.error("enquiry insert failed", error.message);
    return NextResponse.json({ message: "We couldn't submit your enquiry. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
