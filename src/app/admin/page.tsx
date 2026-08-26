import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge, leadStatusVariant } from "@/components/ui/badge";
import { leadStatusLabels } from "@/lib/config/site";
import { ButtonLink } from "@/components/ui/button";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { Users } from "lucide-react";

async function getStats() {
  const supabase = await createClient();

  const [
    { count: totalProjects },
    { count: publishedProjects },
    { count: draftProjects },
    { count: totalLeads },
    { count: newLeads },
    { count: qualifiedLeads },
    { count: siteVisits },
    { count: bookings },
    { data: recentLeads },
  ] = await Promise.all([
    supabase.from("projects").select("*", { count: "exact", head: true }),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("content_status", "published"),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("content_status", "draft"),
    supabase.from("leads").select("*", { count: "exact", head: true }),
    supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "qualified"),
    supabase.from("leads").select("*", { count: "exact", head: true }).in("status", ["site_visit_scheduled", "site_visit_done"]),
    supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "booked"),
    supabase.from("leads").select("id, name, phone, status, created_at, projects(name)").order("created_at", { ascending: false }).limit(8),
  ]);

  return {
    totalProjects: totalProjects ?? 0,
    publishedProjects: publishedProjects ?? 0,
    draftProjects: draftProjects ?? 0,
    totalLeads: totalLeads ?? 0,
    newLeads: newLeads ?? 0,
    qualifiedLeads: qualifiedLeads ?? 0,
    siteVisits: siteVisits ?? 0,
    bookings: bookings ?? 0,
    recentLeads: recentLeads ?? [],
  };
}

export default async function AdminDashboardPage() {
  const stats = await getStats();

  const cards = [
    { label: "Total Projects", value: stats.totalProjects },
    { label: "Published Projects", value: stats.publishedProjects },
    { label: "Draft Projects", value: stats.draftProjects },
    { label: "Total Leads", value: stats.totalLeads },
    { label: "New Leads", value: stats.newLeads },
    { label: "Qualified Leads", value: stats.qualifiedLeads },
    { label: "Site Visits", value: stats.siteVisits },
    { label: "Bookings", value: stats.bookings },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">A quick look at how True Homes is performing.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{c.label}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{c.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Recent Leads</h2>
          <ButtonLink href="/admin/leads" variant="ghost" size="sm">
            View all →
          </ButtonLink>
        </div>

        {stats.recentLeads.length === 0 ? (
          <EmptyState icon={Users} title="No leads yet" description="Enquiries submitted from the website will show up here." />
        ) : (
          <Card>
            <div className="divide-y divide-slate-100">
              {stats.recentLeads.map((lead: any) => (
                <Link key={lead.id} href={`/admin/leads/${lead.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{lead.name}</p>
                    <p className="text-xs text-slate-500">
                      {lead.phone} {lead.projects?.name ? `· ${lead.projects.name}` : ""}
                    </p>
                  </div>
                  <Badge variant={leadStatusVariant[lead.status]}>{leadStatusLabels[lead.status]}</Badge>
                </Link>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
