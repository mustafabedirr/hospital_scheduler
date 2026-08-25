"use client";

import Header from "@/components/shadcn-space/blocks/topbar-06/header";
import { useUiStore } from "@/store/ui-store";
import type { ReactNode } from "react";

type TopbarProps = {
  title: string;
  subtitle: string;
  actions?: ReactNode;
  titleAddon?: ReactNode;
};

export function Topbar({ title, subtitle, actions, titleAddon }: TopbarProps) {
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  return (
    <Header
      title={title}
      subtitle={subtitle}
      actions={actions}
      titleAddon={titleAddon}
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebar={toggleSidebar}
    />
  );
}
