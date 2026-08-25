"use client";

import { useEffect, type ReactNode } from "react";
import { useUiStore } from "@/store/ui-store";

type PageTopbarActionsProps = {
  actions?: ReactNode;
  titleAddon?: ReactNode;
};

export function PageTopbarActions({ actions = null, titleAddon = null }: PageTopbarActionsProps) {
  const setTopbarActions = useUiStore((state) => state.setTopbarActions);
  const setTopbarTitleAddon = useUiStore((state) => state.setTopbarTitleAddon);
  const clearTopbarControls = useUiStore((state) => state.clearTopbarControls);

  useEffect(() => {
    setTopbarActions(actions);
    setTopbarTitleAddon(titleAddon);

    return () => {
      clearTopbarControls();
    };
  }, [actions, clearTopbarControls, setTopbarActions, setTopbarTitleAddon, titleAddon]);

  return null;
}
