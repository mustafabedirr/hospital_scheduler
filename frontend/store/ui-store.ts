import type { ReactNode } from "react";
import { create } from "zustand";

type UiState = {
  sidebarCollapsed: boolean;
  topbarActions: ReactNode | null;
  topbarTitleAddon: ReactNode | null;
  unreadCount: number;
  toggleSidebar: () => void;
  setTopbarActions: (actions: ReactNode | null) => void;
  setTopbarTitleAddon: (addon: ReactNode | null) => void;
  clearTopbarControls: () => void;
  setUnreadCount: (count: number) => void;
};

export const useUiStore = create<UiState>((set) => ({
  sidebarCollapsed: false,
  topbarActions: null,
  topbarTitleAddon: null,
  unreadCount: 0,
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setTopbarActions: (actions) => set({ topbarActions: actions }),
  setTopbarTitleAddon: (addon) => set({ topbarTitleAddon: addon }),
  clearTopbarControls: () => set({ topbarActions: null, topbarTitleAddon: null }),
  setUnreadCount: (count) => set({ unreadCount: count }),
}));
