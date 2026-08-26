import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Badge, leadStatusVariant } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Users, AlertTriangle } from "lucide-react";
import { leadStatusLabels, leadSourceLabels } from "@/lib/config/site";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const statusTabs = ["all", "new", "contacted", "qualified", "site_visit_scheduled", "site_visit_done", "booked", "lost", "not_interested"];

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; source?: string; project?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  let query = supabase.from("leads").select("*, projects(name, slug)").order("created_at", { ascending: false });
  if (params.status && params.status !== "all") query = query.eq("status", params.status);
  if (params.source) query = query.eq("source", params.source);
  if (params.q) query = query.or(`name.ilike.%${params.q}%,phone.ilike.%${params.q}%,email.ilike.%${params.q}%`);

  const { data: leads } = await query;

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Leads</h1>
      <p className="mt-1 text-sm text-slate-500">{leads?.length ?? 0} matching leads</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {statusTabs.map((s) => (
          <Link
            key={s}
            href={`/admin/leads?status=${s}`}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm",
              (params.status ?? "all") === s ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 text-slate-600 hover:bg-slate-50"
            )}
          >
            {s === "all" ? "All" : leadStatusLabels[s]}
          </Link>
        ))}
      </div>

      <form className="mt-4 flex gap-3" method="get">
        <input type="hidden" name="status" value={params.status ?? "all"} />
        <input name="q" defaultValue={params.q} placeholder="Search name, phone, or email…" className="h-10 w-72 rounded-md border border-slate-300 px-3 text-sm" />
        <select name="source" defaultValue={params.source} className="h-10 rounded-md border border-slate-300 px-3 text-sm">
          <option value="">All Sources</option>
          {Object.entries(leadSourceLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button type="submit" className="h-10 rounded-md border border-slate-300 px-4 text-sm font-medium">Filter</button>
      </form>

      <div className="mt-6">
        {!leads || leads.length === 0 ? (
          <EmptyState icon={Users} title="No leads found" description="Enquiries submitted from the website will appear here." />
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead: any) => (
                  <tr key={lead.id} className="cursor-pointer hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link href={`/admin/leads/${lead.id}`} className="flex items-center gap-2 font-medium text-slate-900">
                        {lead.name}
                        {lead.is_possible_duplicate && <AlertTriangle className="h-3.5 w-3.5 text-amber-500" titleAccess="Possible duplicate" />}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{lead.phone}</td>
                    <td className="px-4 py-3 text-slate-500">{lead.projects?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-500">{leadSourceLabels[lead.source]}</td>
                    <td className="px-4 py-3"><Badge variant={leadStatusVariant[lead.status]}>{leadStatusLabels[lead.status]}</Badge></td>
                    <td className="px-4 py-3 text-slate-400">{format(new Date(lead.created_at), "d MMM yyyy, h:mm a")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
