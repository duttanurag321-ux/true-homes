import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms and Conditions" };
export default function TermsPage() {
  return (
    <div className="mx-auto max-w-content px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-slate-900">Terms and Conditions</h1>
      <div className="prose prose-slate mt-6 max-w-2xl">
        <p>
          [Placeholder — replace with True Homes' actual terms before launch.] Use of this website is subject to
          standard terms regarding accuracy of listed information (subject to change), no binding offer being
          created by an enquiry, and applicable local real estate regulations.
        </p>
      </div>
    </div>
  );
}
