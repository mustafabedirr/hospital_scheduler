"use client";

import { useState, type ReactElement } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Props = {
  trigger: ReactElement;
  defaultOpen?: boolean;
  align?: "start" | "center" | "end";
};

type Language = {
  value: string;
  label: string;
  icon: string;
};

const LANGUAGES: Language[] = [
  {
    value: "turkish",
    label: "Türkçe",
    icon: "https://images.shadcnspace.com/assets/flags/flag-turkey.svg",
  },
  {
    value: "english",
    label: "English",
    icon: "https://images.shadcnspace.com/assets/flags/flag-us.svg",
  },
  {
    value: "german",
    label: "Deutsch",
    icon: "https://images.shadcnspace.com/assets/flags/flag-germany.svg",
  },
  {
    value: "arabic",
    label: "العربية",
    icon: "https://images.shadcnspace.com/assets/flags/flag-saudi-arabia.svg",
  },
];

const itemClass =
  "cursor-pointer gap-2 pl-2 text-sm data-[state=checked]:bg-accent data-[state=checked]:text-accent-foreground [&>span]:hidden";

const LanguageDropdown = ({ trigger, defaultOpen, align = "end" }: Props) => {
  const [language, setLanguage] = useState(LANGUAGES[0].value);

  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-50 max-w-[calc(100vw-32px)] border border-slate-200 bg-white text-slate-950 shadow-2xl"
        align={align}
        collisionPadding={16}
      >
        <DropdownMenuRadioGroup
          value={language}
          onValueChange={setLanguage}
          className="flex flex-col gap-2"
        >
          {LANGUAGES.map(({ value, label, icon }) => (
            <DropdownMenuRadioItem key={value} value={value} className={itemClass}>
              <img src={icon} alt={label} width={16} height={16} className="rounded-full" />
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageDropdown;
