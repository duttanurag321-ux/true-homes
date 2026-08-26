"use client";

import { useState } from "react";
import { Input, Textarea, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { updateSectionData, deleteSection, reorderSections } from "@/lib/actions/pages";
import { ChevronUp, ChevronDown, Trash2, Plus } from "lucide-react";
import type { PageSection, SectionType } from "@/types/database";

const SECTION_LABELS: Record<SectionType, string> = {
  hero: "Hero",
  text: "Text",
  image_text: "Image + Text",
  featured_projects: "Featured Projects (automatic)",
  project_grid: "Project Grid",
  testimonials: "Testimonials (automatic)",
  faq: "FAQ",
  cta: "Call to Action",
  lead_form: "Lead Form",
};

export function SectionList({ pageId, sections }: { pageId: string; sections: PageSection[] }) {
  const [order, setOrder] = useState(sections.map((s) => s.id));
  const byId = Object.fromEntries(sections.map((s) => [s.id, s]));

  function move(index: number, dir: -1 | 1) {
    const next = [...order];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    reorderSections(pageId, next);
  }

  return (
    <div className="space-y-4">
      {order.map((id, index) => {
        const section = byId[id];
        if (!section) return null;
        return (
          <div key={id} className="rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <p className="text-sm font-semibold text-slate-900">{SECTION_LABELS[section.type as SectionType]}</p>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => move(index, -1)} className="rounded p-1.5 text-slate-400 hover:bg-slate-50" disabled={index === 0}>
                  <ChevronUp className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => move(index, 1)} className="rounded p-1.5 text-slate-400 hover:bg-slate-50" disabled={index === order.length - 1}>
                  <ChevronDown className="h-4 w-4" />
                </button>
                <ConfirmDialog
                  trigger={<button type="button" className="rounded p-1.5 text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>}
                  title="Delete this section?"
                  description="This will remove it from the page immediately."
                  onConfirm={async () => { await deleteSection(id, pageId); }}
                />
              </div>
            </div>
            <div className="p-4">
              <SectionFields section={section} pageId={pageId} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SectionFields({ section, pageId }: { section: PageSection; pageId: string }) {
  const [data, setData] = useState<Record<string, any>>(section.data ?? {});
  const [saved, setSaved] = useState(false);

  function set(key: string, value: unknown) {
    setData((d) => ({ ...d, [key]: value }));
    setSaved(false);
  }

  async function save() {
    await updateSectionData(section.id, pageId, data);
    setSaved(true);
  }

  const field = (key: string, label: string, type: "input" | "textarea" = "input") => (
    <div>
      <Label>{label}</Label>
      {type === "textarea" ? (
        <Textarea rows={3} value={data[key] ?? ""} onChange={(e) => set(key, e.target.value)} />
      ) : (
        <Input value={data[key] ?? ""} onChange={(e) => set(key, e.target.value)} />
      )}
    </div>
  );

  let content: React.ReactNode;
  switch (section.type) {
    case "hero":
      content = (
        <div className="grid gap-4 sm:grid-cols-2">
          {field("heading", "Heading")}
          {field("subheading", "Subheading")}
          {field("background_image", "Background Image URL")}
          {field("cta_text", "CTA Text")}
          {field("cta_link", "CTA Link")}
        </div>
      );
      break;
    case "text":
      content = (
        <div className="space-y-4">
          {field("heading", "Heading")}
          {field("content", "Content (HTML supported)", "textarea")}
        </div>
      );
      break;
    case "image_text":
      content = (
        <div className="grid gap-4 sm:grid-cols-2">
          {field("image", "Image URL")}
          {field("heading", "Heading")}
          {field("text", "Text", "textarea")}
          <div>
            <Label>Image Position</Label>
            <select value={data.image_position ?? "left"} onChange={(e) => set("image_position", e.target.value)} className="h-11 w-full rounded-md border border-slate-300 px-3 text-sm">
              <option value="left">Left</option>
              <option value="right">Right</option>
            </select>
          </div>
        </div>
      );
      break;
    case "cta":
      content = (
        <div className="grid gap-4 sm:grid-cols-2">
          {field("heading", "Heading")}
          {field("text", "Supporting Text")}
          {field("button_text", "Button Text")}
          {field("button_link", "Button Link")}
          {field("background_image", "Background Image URL")}
        </div>
      );
      break;
    case "lead_form":
      content = <div className="max-w-sm">{field("heading", "Heading")}</div>;
      break;
    case "project_grid":
      content = (
        <div className="grid gap-4 sm:grid-cols-3">
          {field("limit", "Number of Projects")}
          {field("category", "Category ID (optional)")}
          {field("location", "Location filter (optional)")}
        </div>
      );
      break;
    case "faq":
      content = <FaqEditor data={data} onChange={set} />;
      break;
    case "featured_projects":
    case "testimonials":
      content = <p className="text-sm text-slate-500">This section pulls content automatically — nothing to configure.</p>;
      break;
    default:
      content = null;
  }

  return (
    <div>
      {content}
      {section.type !== "featured_projects" && section.type !== "testimonials" && (
        <div className="mt-4 flex items-center gap-3">
          <Button type="button" size="sm" onClick={save}>Save Section</Button>
          {saved && <span className="text-sm text-emerald-600">Saved.</span>}
        </div>
      )}
    </div>
  );
}

function FaqEditor({ data, onChange }: { data: Record<string, any>; onChange: (key: string, value: unknown) => void }) {
  const items: { question: string; answer: string }[] = data.items ?? [];

  function update(index: number, field: "question" | "answer", value: string) {
    const next = [...items];
    next[index] = { ...next[index], [field]: value };
    onChange("items", next);
  }

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="grid gap-2 rounded-md border border-slate-200 p-3 sm:grid-cols-2">
          <Input placeholder="Question" value={item.question} onChange={(e) => update(i, "question", e.target.value)} />
          <Input placeholder="Answer" value={item.answer} onChange={(e) => update(i, "answer", e.target.value)} />
        </div>
      ))}
      <Button type="button" variant="secondary" size="sm" onClick={() => onChange("items", [...items, { question: "", answer: "" }])}>
        <Plus className="h-4 w-4" /> Add Question
      </Button>
    </div>
  );
}

export function AddSectionMenu({ pageId, nextOrder }: { pageId: string; nextOrder: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <Button type="button" variant="secondary" onClick={() => setOpen((o) => !o)}>
        <Plus className="h-4 w-4" /> Add Section
      </Button>
      {open && (
        <div className="absolute left-0 z-10 mt-2 w-64 rounded-md border border-slate-200 bg-white shadow-lg">
          {(Object.keys(SECTION_LABELS) as SectionType[]).map((type) => (
            <button
              key={type}
              type="button"
              className="block w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50"
              onClick={async () => {
                const { addSection } = await import("@/lib/actions/pages");
                await addSection(pageId, type, nextOrder);
                setOpen(false);
                window.location.reload();
              }}
            >
              {SECTION_LABELS[type]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
