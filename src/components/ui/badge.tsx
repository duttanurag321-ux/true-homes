import { cn } from "@/lib/utils";

const styles = {
  neutral: "bg-slate-100 text-slate-700",
  brand: "bg-brand-100 text-brand-800",
  accent: "bg-accent-400/15 text-accent-600",
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-red-100 text-red-700",
  info: "bg-sky-100 text-sky-700",
};

export function Badge({
  variant = "neutral",
  className,
  children,
}: {
  variant?: keyof typeof styles;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", styles[variant], className)}>
      {children}
    </span>
  );
}

export const leadStatusVariant: Record<string, keyof typeof styles> = {
  new: "info",
  contacted: "brand",
  qualified: "accent",
  site_visit_scheduled: "warning",
  site_visit_done: "warning",
  booked: "success",
  lost: "danger",
  not_interested: "neutral",
};

export const projectStatusVariant: Record<string, keyof typeof styles> = {
  upcoming: "info",
  new_launch: "accent",
  under_construction: "warning",
  ready_to_move: "success",
  sold_out: "neutral",
};
