import { createClient } from "@/lib/supabase/server";
import { ProjectForm } from "@/components/admin/project-form";

export default async function NewProjectPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase.from("categories").select("*").order("name");

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Add New Project</h1>
      <p className="mt-1 text-sm text-slate-500">Fill in the details below. You can save as draft and publish later.</p>
      <div className="mt-6">
        <ProjectForm categories={categories ?? []} />
      </div>
    </div>
  );
}
