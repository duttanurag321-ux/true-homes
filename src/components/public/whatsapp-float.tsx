import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/config/site";

export function WhatsappFloat() {
  return (
    <a
      href={whatsappLink("Hi, I'm interested in True Homes projects.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg transition-transform hover:scale-105"
    >
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}
