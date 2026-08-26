"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { addCustomAmenity, toggleProjectAmenity } from "@/lib/actions/amenities";
import type { Amenity } from "@/types/database";

export function ProjectAmenitiesManager({
  projectId,
  allAmenities,
  selectedIds,
}: {
  projectId: string;
  allAmenities: Amenity[];
  selectedIds: string[];
}) {
  const [selected, setSelected] = useState(new Set(selectedIds));
  const [newAmenity, setNewAmenity] = useState("");
  const [list, setList] = useState(allAmenities);

  async function toggle(id: string) {
    const next = new Set(selected);
    const isEnabled = next.has(id);
    next.delete(id);
    if (!isEnabled) next.add(id);
    setSelected(next);
    await toggleProjectAmenity(projectId, id, !isEnabled);
  }

  async function addNew() {
    if (!newAmenity.trim()) return;
    const result = await addCustomAmenity(newAmenity.trim());
    if (result?.data) {
      setList((l) => [...l, result.data]);
      setNewAmenity("");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {list.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => toggle(a.id)}
            className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
              selected.has(a.id) ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {a.name}
          </button>
        ))}
      </div>
      <div className="mt-4 flex max-w-sm gap-2">
        <Input value={newAmenity} onChange={(e) => setNewAmenity(e.target.value)} placeholder="Add custom amenity…" />
        <Button type="button" variant="secondary" onClick={addNew}>Add</Button>
      </div>
    </div>
  );
}
