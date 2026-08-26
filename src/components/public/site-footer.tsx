import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import type { SiteSettings } from "@/types/database";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const phone = settings.contact_phone || siteConfig.contact.phone;
  const email = settings.contact_email || siteConfig.contact.email;

  return (
    <footer className="border-t border-slate-100 bg-brand-950 text-brand-100">
      <div className="mx-auto max-w-content px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <p className="font-serif text-xl font-semibold text-white">{settings.site_name}</p>
            <p className="mt-3 max-w-xs text-sm text-brand-300">{settings.tagline || siteConfig.tagline}</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Explore</p>
            <ul className="mt-3 space-y-2 text-sm text-brand-300">
              <li><Link href="/projects" className="hover:text-white">All Projects</Link></li>
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Legal</p>
            <ul className="mt-3 space-y-2 text-sm text-brand-300">
              <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:text-white">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Contact</p>
            <ul className="mt-3 space-y-2 text-sm text-brand-300">
              {phone && <li>{phone}</li>}
              {email && <li>{email}</li>}
              {settings.address && <li>{settings.address}</li>}
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-white/10 pt-6 text-xs text-brand-400">
          © {new Date().getFullYear()} {settings.site_name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
