import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { FileText, Plus } from "lucide-react";
import { format } from "date-fns";

export default async function AdminPagesList() {
  const supabase = await createClient();
  const { data: pages } = await supabase.from("pages").select("*").order("updated_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Pages</h1>
          <p className="mt-1 text-sm text-slate-500">Create additional website pages without code.</p>
        </div>
        <ButtonLink href="/admin/pages/new"><Plus className="h-4 w-4" /> Add New Page</ButtonLink>
      </div>

      <div className="mt-6">
        {!pages || pages.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No pages yet"
            description="Create a page like 'Investment Opportunities' and build it from reusable sections."
            action={<ButtonLink href="/admin/pages/new">Create Your First Page</ButtonLink>}
          />
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">URL</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pages.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link href={`/admin/pages/${p.id}`} className="font-medium text-slate-900">{p.title}</Link>
                    </td>
                    <td className="px-4 py-3 text-slate-500">/{p.slug}</td>
                    <td className="px-4 py-3">
                      <Badge variant={p.content_status === "published" ? "success" : p.content_status === "draft" ? "neutral" : "warning"}>
                        {p.content_status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{format(new Date(p.updated_at), "d MMM yyyy")}</td>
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
