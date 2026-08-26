"use client";

import { useState, useTransition } from "react";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { addLeadNote } from "@/lib/actions/leads";
import { format } from "date-fns";

interface Note { id: string; content: string; created_at: string; author_id: string | null; }

export function LeadNotes({ leadId, notes }: { leadId: string; notes: Note[] }) {
  const [content, setContent] = useState("");
  const [pending, startTransition] = useTransition();
  const [localNotes, setLocalNotes] = useState(notes);

  function submit() {
    if (!content.trim()) return;
    const text = content;
    setContent("");
    startTransition(async () => {
      await addLeadNote(leadId, text);
      setLocalNotes((n) => [{ id: `temp-${Date.now()}`, content: text, created_at: new Date().toISOString(), author_id: null }, ...n]);
    });
  }

  return (
    <div>
      <Textarea
        rows={3}
        placeholder="e.g. Called customer. Interested in a 3 BHK. Requested a site visit next weekend."
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <div className="mt-2 flex justify-end">
        <Button type="button" size="sm" onClick={submit} disabled={pending || !content.trim()}>
          {pending ? "Saving…" : "Add Note"}
        </Button>
      </div>

      <div className="mt-6 space-y-4">
        {localNotes.length === 0 && <p className="text-sm text-slate-400">No notes yet.</p>}
        {localNotes.map((note) => (
          <div key={note.id} className="rounded-md border border-slate-200 p-3">
            <p className="text-sm text-slate-700">{note.content}</p>
            <p className="mt-1.5 text-xs text-slate-400">{format(new Date(note.created_at), "d MMM yyyy, h:mm a")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
