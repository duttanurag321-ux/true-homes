import type { Metadata } from "next";

export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-content px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-slate-900">About True Homes</h1>
      <div className="prose prose-slate mt-6 max-w-2xl">
        <p>
          [Placeholder content — replace from /admin, or edit this file directly.] True Homes was built on a
          simple idea: buying a home shouldn't feel like a guessing game. We work closely with a small number
          of developers we trust, and we stay involved with every enquiry from the first phone call through to
          possession.
        </p>
        <p>
          Add your company's real story, milestones, and team information here. This page is intentionally kept
          simple as a starting template — for fully admin-editable pages, use the Pages CMS at
          <code>/admin/pages</code>.
        </p>
      </div>
    </div>
  );
}
