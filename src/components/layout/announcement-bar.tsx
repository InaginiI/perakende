import { Phone } from "lucide-react";
import { getSiteSettings } from "@/db/queries/settings";

export async function AnnouncementBar() {
  const settings = await getSiteSettings();

  return (
    <div className="bg-primary-900 text-primary-50 text-xs sm:text-sm">
      <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
        <p className="truncate">{settings.announcementText}</p>
        <a
          href={`tel:${settings.phoneDisplay.replace(/\s+/g, "")}`}
          className="hidden shrink-0 items-center gap-1.5 font-medium hover:text-white sm:flex"
        >
          <Phone className="size-3.5" />
          {settings.phoneDisplay}
        </a>
      </div>
    </div>
  );
}
