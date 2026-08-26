import { EnquiryForm } from "@/components/public/enquiry-form";
import { siteConfig, telLink, whatsappLink } from "@/lib/config/site";
import { getSiteSettings } from "@/lib/data/public";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact Us" };

export default async function ContactPage() {
  const settings = await getSiteSettings();
  return (
    <div className="mx-auto max-w-content px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-slate-900">Contact Us</h1>
      <p className="mt-3 max-w-xl text-slate-500">
        Have a question about one of our projects, or just want to talk through your options? We're here to help.
      </p>
      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 p-6">
          <EnquiryForm />
        </div>
        <div className="space-y-6">
          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 h-5 w-5 text-brand-700" />
            <div>
              <p className="font-medium text-slate-900">Call us</p>
              <a href={telLink(settings.contact_phone || siteConfig.contact.phone)} className="text-sm text-slate-500 hover:text-brand-700">
                {settings.contact_phone || siteConfig.contact.phone}
              </a>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MessageCircle className="mt-0.5 h-5 w-5 text-brand-700" />
            <div>
              <p className="font-medium text-slate-900">WhatsApp</p>
              <a href={whatsappLink()} className="text-sm text-slate-500 hover:text-brand-700">Chat with us</a>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-5 w-5 text-brand-700" />
            <div>
              <p className="font-medium text-slate-900">Email</p>
              <a href={`mailto:${settings.contact_email || siteConfig.contact.email}`} className="text-sm text-slate-500 hover:text-brand-700">
                {settings.contact_email || siteConfig.contact.email}
              </a>
            </div>
          </div>
          {settings.address && (
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-brand-700" />
              <div>
                <p className="font-medium text-slate-900">Office</p>
                <p className="text-sm text-slate-500">{settings.address}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
