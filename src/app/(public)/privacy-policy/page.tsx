import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy Policy" };
export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-content px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-slate-900">Privacy Policy</h1>
      <div className="prose prose-slate mt-6 max-w-2xl">
        <p>
          [Placeholder — replace with True Homes' actual privacy policy before launch.] This page explains what
          information we collect through enquiry forms (name, phone, email, and any message you provide), why we
          collect it (to respond to your enquiry and share relevant project information), and how it is stored
          (in our secure Supabase database, accessible only to authorized True Homes staff).
        </p>
      </div>
    </div>
  );
}
