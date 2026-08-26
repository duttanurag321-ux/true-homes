import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { LeadStatusSelect } from "@/components/admin/lead-status-select";
import { LeadNotes } from "@/components/admin/lead-notes";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { leadSourceLabels, telLink, whatsappLink } from "@/lib/config/site";
import { Phone, MessageCircle, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: lead }, { data: notes }, { data: activity }] = await Promise.all([
    supabase.from("leads").select("*, projects(id, name, slug)").eq("id", id).maybeSingle(),
    supabase.from("lead_notes").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
    supabase.from("lead_activity").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
  ]);

  if (!lead) notFound();

  let duplicates: any[] = [];
  if (lead.is_possible_duplicate) {
    const { data } = await supabase
      .from("leads")
      .select("id, name, created_at, status, projects(name)")
      .neq("id", id)
      .or(`phone.eq.${lead.phone}${lead.email ? `,email.eq.${lead.email}` : ""}`)
      .order("created_at", { ascending: false });
    duplicates = data ?? [];
  }

  return (
    <div>
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{lead.name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Submitted {format(new Date(lead.created_at), "d MMM yyyy, h:mm a")} via {leadSourceLabels[lead.source]}
          </p>
        </div>
        <LeadStatusSelect leadId={lead.id} initialStatus={lead.status} />
      </div>

      {lead.is_possible_duplicate && duplicates.length > 0 && (
        <div className="mt-6 rounded-md border border-amber-200 bg-amber-50 p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-amber-800">
            <AlertTriangle className="h-4 w-4" /> Possible duplicate — matching phone/email found on {duplicates.length} other enquir{duplicates.length === 1 ? "y" : "ies"}
          </p>
          <ul className="mt-2 space-y-1 text-sm text-amber-700">
            {duplicates.map((d) => (
              <li key={d.id}>
                <Link href={`/admin/leads/${d.id}`} className="underline">
                  {format(new Date(d.created_at), "d MMM yyyy")} — {d.projects?.name ?? "General enquiry"} ({d.status})
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent>
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Enquiry Details</h2>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-slate-400">Phone</dt><dd className="font-medium text-slate-900">{lead.phone}</dd></div>
                <div><dt className="text-slate-400">Email</dt><dd className="font-medium text-slate-900">{lead.email || "—"}</dd></div>
                <div><dt className="text-slate-400">Interested Project</dt>
                  <dd className="font-medium text-slate-900">
                    {lead.projects ? <Link href={`/admin/projects/${lead.projects.id}`} className="text-brand-700 hover:underline">{lead.projects.name}</Link> : "—"}
                  </dd>
                </div>
                <div><dt className="text-slate-400">Source</dt><dd className="font-medium text-slate-900">{leadSourceLabels[lead.source]}</dd></div>
                <div className="col-span-2"><dt className="text-slate-400">Message</dt><dd className="mt-1 font-medium text-slate-900">{lead.message || "—"}</dd></div>
              </dl>
              <div className="mt-5 flex gap-3">
                <a href={telLink(lead.phone)} className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  <Phone className="h-4 w-4" /> Call Customer
                </a>
                <a href={whatsappLink(`Hi ${lead.name}, this is True Homes following up on your enquiry.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600">
                  <MessageCircle className="h-4 w-4" /> WhatsApp Customer
                </a>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Notes</h2>
              <LeadNotes leadId={lead.id} notes={notes ?? []} />
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardContent>
              <h2 className="mb-3 text-sm font-semibold text-slate-900">Activity History</h2>
              <ul className="space-y-3">
                {(activity ?? []).length === 0 && <p className="text-sm text-slate-400">No status changes yet.</p>}
                {(activity ?? []).map((a: any) => (
                  <li key={a.id} className="text-sm">
                    <p className="text-slate-700">
                      Status changed <Badge variant="neutral">{a.from_value}</Badge> → <Badge variant="brand">{a.to_value}</Badge>
                    </p>
                    <p className="text-xs text-slate-400">{format(new Date(a.created_at), "d MMM yyyy, h:mm a")}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
