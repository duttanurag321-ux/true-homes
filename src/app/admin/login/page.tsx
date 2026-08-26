import { signIn } from "@/lib/actions/auth";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/config/site";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  async function action(formData: FormData) {
    "use server";
    const result = await signIn(formData);
    if (result?.error) {
      const next = String(formData.get("next") || "/admin");
      const { redirect } = await import("next/navigation");
      redirect(`/admin/login?next=${encodeURIComponent(next)}&error=${encodeURIComponent(result.error)}`);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <p className="font-serif text-2xl font-semibold text-brand-800">{siteConfig.name}</p>
        <p className="mt-1 text-sm text-slate-500">Sign in to the admin panel</p>

        <form action={action} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={params.next || "/admin"} />
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" required autoComplete="current-password" />
          </div>
          {params.error && <p className="text-sm text-red-600">{params.error}</p>}
          <Button type="submit" className="w-full">
            Sign In
          </Button>
        </form>
      </div>
    </div>
  );
}
