"use client";

import type { ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  CalendarCheck,
  ClipboardCheck,
  LucideIcon,
  Megaphone,
  Scale,
  Store,
} from "lucide-react";

type Props = {
  trigger: ReactNode;
  defaultOpen?: boolean;
  align?: "start" | "center" | "end";
};

type MenuItem = {
  textColor: string;
  bgColor: string;
  icon: LucideIcon;
  title: string;
  desc: string;
  time: string;
};

const NOTIFICATION_ITEMS: MenuItem[] = [
  {
    textColor: "stroke-blue-500",
    bgColor: "bg-blue-500/10",
    icon: ClipboardCheck,
    title: "Onay bekleyen izin talebi",
    desc: "Ayşe Yılmaz için 2 günlük talep incelenmeyi bekliyor.",
    time: "09:00",
  },
  {
    textColor: "stroke-orange-400",
    bgColor: "bg-orange-400/10",
    icon: CalendarCheck,
    title: "Otomatik liste tamamlandı",
    desc: "Dahiliye birimi için yeni vardiya taslağı hazır.",
    time: "10:15",
  },
  {
    textColor: "stroke-teal-400",
    bgColor: "bg-teal-400/10",
    icon: Store,
    title: "Vardiya pazarı başvurusu",
    desc: "Gece nöbeti ilanına 3 personel talip oldu.",
    time: "12:30",
  },
  {
    textColor: "stroke-red-500",
    bgColor: "bg-red-500/10",
    icon: Scale,
    title: "Nöbet dengesi uyarısı",
    desc: "Acil servis ekibinde gece nöbeti yoğunluğu arttı.",
    time: "15:00",
  },
  {
    textColor: "stroke-sky-400",
    bgColor: "bg-sky-400/10",
    icon: Megaphone,
    title: "Ekip duyurusu",
    desc: "Hafta sonu planlama notları yönetici tarafından paylaşıldı.",
    time: "16:00",
  },
];

const NotificationDropdown = ({
  trigger,
  defaultOpen,
  align = "end",
}: Props) => {
  return (
    <div className="flex items-center justify-center">
      <DropdownMenu defaultOpen={defaultOpen}>
        <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>

        <DropdownMenuContent
          align={align}
          collisionPadding={16}
          className="p-0 w-sm max-w-[calc(100vw-32px)] rounded-2xl border border-slate-200 bg-white text-slate-950 shadow-2xl data-open:slide-in-from-top-20! data-closed:slide-out-to-top-20 data-open:fade-in-0 data-closed:fade-out-0 data-closed:zoom-out-100 duration-400"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex items-center justify-between p-4">
              <p className="text-base font-medium text-popover-foreground">
                Bildirimler
              </p>
              <Badge className="h-5 font-normal leading-0">5 yeni</Badge>
            </DropdownMenuLabel>

            {NOTIFICATION_ITEMS.map(
              ({ bgColor, textColor, icon: Icon, title, desc, time }) => (
                <DropdownMenuItem
                  key={title}
                  className="mx-1.5 my-1 flex cursor-pointer items-center justify-between p-2"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className={cn("rounded-xl p-2.5", bgColor)}>
                      <Icon size={20} className={cn("size-5", textColor)} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-popover-foreground">
                        {title}
                      </p>
                      <p className="max-w-52 truncate text-sm text-muted-foreground">
                        {desc}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 text-xs text-muted-foreground">{time}</p>
                </DropdownMenuItem>
              ),
            )}

            <div className="mx-1.5 my-1 p-2">
              <Button className="w-full cursor-pointer rounded-xl hover:bg-primary/80">
                Tüm bildirimleri gör
              </Button>
            </div>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default NotificationDropdown;
