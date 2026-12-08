"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { DataTable, type Column } from "../kit/DataTable";
import { ExpenseTypeDialog } from "./ExpenseTypeDialog";
import type { ExpenseType } from "./expenses-api";
import { PencilIcon, PlusIcon, TagIcon } from "@/components/ui/icons";
import { Button } from "../kit/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { SectionCard } from "../kit/SectionCard";

/** The pickable expense types; renaming one keeps old expenses as recorded. */
export function ExpenseTypesPanel({ types, canManage, onChanged }: { types: readonly ExpenseType[]; canManage: boolean; onChanged: () => void }) {
  const t = useTranslations("admin.expenses.types");
  const [editing, setEditing] = useState<ExpenseType | "new" | null>(null);
  const activeLabel = useTranslations("admin.expenses.active");

  const columns: Column<ExpenseType>[] = [
    { key: "name", header: t("name"), cell: (type) => <span className="font-bold">{type.name}</span> },
    { key: "sort", header: t("sortOrder"), align: "end", cell: (type) => <span className="text-sm">{type.sortOrder}</span> },
    { key: "active", header: t("active"), cell: (type) => <StatusBadge tone={type.isActive ? "success" : "neutral"}>{type.isActive ? activeLabel("yes") : activeLabel("no")}</StatusBadge> },
    ...(canManage ? [{ key: "edit", header: "", cell: (type: ExpenseType) => <Button size="sm" variant="ghost" icon={PencilIcon} onClick={() => setEditing(type)}>{t("edit")}</Button> }] : [])
  ];

  return (
    <SectionCard title={t("title")} icon={TagIcon} actions={canManage ? <Button icon={PlusIcon} size="sm" onClick={() => setEditing("new")}>{t("add")}</Button> : null}>
      <DataTable label={t("title")} columns={columns} state={{ status: "ready", data: types }} onRetry={onChanged} rowKey={(type) => type.id} empty={t("empty")} />
      {editing ? <ExpenseTypeDialog type={editing === "new" ? null : editing} onSaved={onChanged} onStale={onChanged} onClose={() => setEditing(null)} /> : null}
    </SectionCard>
  );
}
