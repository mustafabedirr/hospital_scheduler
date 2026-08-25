"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { BellRing, Globe, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import LanguageDropdown from "@/components/shadcn-space/blocks/topbar-06/header/dropdown-language";
import ProfileDropdown from "@/components/shadcn-space/blocks/topbar-06/header/dropdown-profile";
import Search from "@/components/shadcn-space/blocks/topbar-06/header/search";
import NotificationDropdown from "@/components/shadcn-space/blocks/topbar-06/header/notification-dropdown";

type HeaderProps = {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  titleAddon?: ReactNode;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  showSidebarTrigger?: boolean;
};

export default function Header({
  title = "Admin Dashboard",
  subtitle: _subtitle = "Vardiya kapasitesi, uygunluk skoru ve ekip yoğunluğunu aynı klinik operasyon dilinde izleyin.",
  actions,
  titleAddon,
  sidebarCollapsed = false,
  onToggleSidebar,
  showSidebarTrigger = true,
}: HeaderProps) {
  const CollapseIcon = sidebarCollapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto flex min-h-[68px] items-center justify-between gap-6 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-4 self-stretch">
          {onToggleSidebar ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-9 shrink-0 cursor-pointer rounded-none border-0 bg-transparent p-0 text-slate-950 shadow-none hover:bg-transparent hover:text-slate-700 focus-visible:ring-0 focus-visible:ring-offset-0 [&_svg]:size-5"
                aria-label={sidebarCollapsed ? "Sidebar aç" : "Sidebar daralt"}
                onClick={onToggleSidebar}
              >
                <CollapseIcon className="size-5" />
              </Button>
              <Separator
                orientation="vertical"
                className="hidden h-5! bg-slate-200 sm:block self-center!"
              />
            </>
          ) : showSidebarTrigger ? (
            <>
              <SidebarTrigger className="[&_svg]:size-5! cursor-pointer" />
              <Separator
                orientation="vertical"
                className="hidden h-4! sm:block self-center!"
              />
            </>
          ) : null}
          <div className="flex min-w-0 items-center self-stretch">
            <h1 className="truncate text-[20px] font-semibold leading-none tracking-normal text-slate-950">
              {title}
            </h1>
            {titleAddon ? <div className="ml-2 flex shrink-0 items-center">{titleAddon}</div> : null}
          </div>
        </div>
        <div>
          <Search />
        </div>
        <div className="flex items-center gap-2.5">
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
          <NotificationDropdown
            defaultOpen={false}
            align="end"
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Bildirimler"
                className="relative size-9 rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50 before:absolute before:right-1.5 before:top-1 before:z-10 before:size-2 before:rounded-full before:bg-red-500"
              >
                <BellRing className="size-4" />
              </Button>
            }
          />
          <LanguageDropdown
            align="end"
            trigger={
              <Button
                id="language-dropdown-trigger-06"
                type="button"
                aria-label="Dil seçimi"
                variant="ghost"
                size="icon"
                className="size-9 rounded-full! border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50 focus-visible:ring-0! focus-visible:shadow-none! cursor-pointer"
                suppressHydrationWarning
              >
                <Globe size={16} />
              </Button>
            }
          />
          <ProfileDropdown
            trigger={
              <Button
                id="profile-dropdown-trigger-06"
                type="button"
                aria-label="Profil menüsü"
                variant="ghost"
                size="icon"
                className="size-9 rounded-full border border-slate-200 bg-white shadow-sm cursor-pointer"
                suppressHydrationWarning
              >
                <Avatar className="size-7 rounded-full">
                  <AvatarImage src="https://images.shadcnspace.com/assets/profiles/user-11.jpg" />
                  <AvatarFallback>NJ</AvatarFallback>
                </Avatar>
              </Button>
            }
          />
        </div>
      </div>
    </header>
  );
}
