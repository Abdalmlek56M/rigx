"use client";

import type { ComponentType } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { StatusTone } from "@/components/ui/status-badge-rules";
import { PencilIcon, PlusIcon, TrashIcon, UndoIcon } from "@/components/ui/icons";
import { useAuditLabels } from "./use-audit-labels";

const ACTION_STYLE: Readonly<Record<string, { tone: StatusTone; icon: ComponentType<{ size?: number }> }>> = {
  Created: { tone: "success", icon: PlusIcon },
  Updated: { tone: "info", icon: PencilIcon },
  Deleted: { tone: "danger", icon: TrashIcon },
  SoftDeleted: { tone: "danger", icon: TrashIcon },
  Restored: { tone: "warning", icon: UndoIcon },
  ValuesRestored: { tone: "warning", icon: UndoIcon }
};

/** Semantic action pill with icon: green for additions, blue/carbon for updates, red for deletions, amber for restores. */
export function AuditActionBadge({ action }: { action: string }) {
  const labels = useAuditLabels();
  const style = Object.hasOwn(ACTION_STYLE, action) ? ACTION_STYLE[action] : undefined;
  return (
    <StatusBadge tone={style?.tone ?? "neutral"} icon={style?.icon}>
      {labels.action(action)}
    </StatusBadge>
  );
}
