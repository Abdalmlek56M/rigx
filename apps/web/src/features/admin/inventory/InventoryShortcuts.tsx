"use client";

import { useTranslations } from "next-intl";
import { BanIcon, CartIcon, DocumentIcon, ExternalIcon, EyeIcon, PencilIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { Button, buttonClass, buttonIconSize, IconButton } from "../kit/Button";
import { usePermissions } from "../use-permissions";
import type { StockItem } from "./inventory-api";

/** On a phone every shortcut keeps a 44 px touch area. */
const TOUCH = "max-md:size-11";
const FRAMED_ICON = "border border-line bg-paper hover:border-input-line hover:bg-surface";
const linkClass = `tip ${buttonClass({ variant: "ghost", size: "sm", iconOnly: true })} ${FRAMED_ICON} ${TOUCH}`;

interface ShortcutsProps {
  item: StockItem;
  onQuickEdit: (item: StockItem) => void;
  onToggleHidden: (item: StockItem) => void;
  /** True while this item's visibility is being changed. */
  busy: boolean;
}

/** The quick actions of an item row: quick-edit button, 1-click hide/show toggle, open details, add to POS, preview in store. */
export function InventoryShortcuts({ item, onQuickEdit, onToggleHidden, busy }: ShortcutsProps) {
  const t = useTranslations("admin.inventory.shortcuts");
  const { has } = usePermissions();
  const canAdjust = has("Inventory.StockAdjust");
  const size = buttonIconSize("sm");
  const sellable = item.availableCount > 0;
  const previewable = item.isPublished && !item.isHidden;
  return (
    <span className="flex flex-wrap items-center justify-end gap-1.5 max-md:justify-start">
      {canAdjust ? (
        <Button size="sm" icon={PencilIcon} onClick={() => onQuickEdit(item)}>{t("shortEdit")}</Button>
      ) : null}
      {canAdjust ? (
        <IconButton
          icon={item.isHidden ? EyeIcon : BanIcon}
          size="sm"
          label={t(item.isHidden ? "show" : "hide")}
          className={`${item.isHidden ? "border border-warning/40 bg-warning/10 text-warning hover:bg-warning/20" : FRAMED_ICON} ${TOUCH}`}
          loading={busy}
          onClick={() => onToggleHidden(item)}
        />
      ) : null}
      <Link href={`/admin/inventory/${item.id}`} aria-label={t("open")} data-tip={t("open")} className={linkClass}>
        <DocumentIcon size={size} />
      </Link>
      {has("Sales.CreatePOS") && sellable ? (
        <Link href={`/admin/pos?add=${encodeURIComponent(item.code)}`} aria-label={t("sell")} data-tip={t("sell")} className={linkClass}>
          <CartIcon size={size} />
        </Link>
      ) : null}
      {previewable ? (
        <Link href={`/p/${item.code}`} target="_blank" rel="noreferrer" aria-label={t("preview")} data-tip={t("preview")} className={linkClass}>
          <ExternalIcon size={size} />
        </Link>
      ) : null}
    </span>
  );
}
