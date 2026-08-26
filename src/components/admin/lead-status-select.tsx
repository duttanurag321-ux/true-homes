"use client";

import { useState, useTransition } from "react";
import { Select } from "@/components/ui/input";
import { updateLeadStatus } from "@/lib/actions/leads";
import { leadStatusLabels } from "@/lib/config/site";
import type { LeadStatus } from "@/types/database";

export function LeadStatusSelect({ leadId, initialStatus }: { leadId: string; initialStatus: LeadStatus }) {
  const [status, setStatus] = useState(initialStatus);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      <Select
        value={status}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as LeadStatus;
          setStatus(next);
          startTransition(() => { updateLeadStatus(leadId, next); });
        }}
        className="w-56"
      >
        {Object.entries(leadStatusLabels).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </Select>
      {pending && <span className="text-xs text-slate-400">Saving…</span>}
    </div>
  );
}
