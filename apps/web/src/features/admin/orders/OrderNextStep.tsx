"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowEndIcon } from "@/components/ui/icons";
import { Button } from "../kit/Button";
import { toFormErrors } from "../kit/form-errors";
import { useToast } from "../kit/Toast";
import { forwardKey } from "./order-labels";
import { nextStatus, nextStatusBlock } from "./order-rules";
import { setOrderStatus, type Order } from "./orders-api";

/**
 * The order's next step straight from its row in the list (confirm, start preparing, hand to the courier, delivered), with the
 * same rules as the drawer: a blocked step (blacklist, upfront payment) shows nothing here, so the drawer explains it.
 */
export function OrderNextStep({ order, onDone }: { order: Order; onDone: () => void }) {
  const t = useTranslations("admin.orders.actions");
  const tKit = useTranslations("admin.kit");
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const next = nextStatus(order);
  const forward = forwardKey(next);
  if (!next || !forward || nextStatusBlock(order) !== null) return null;

  const advance = async () => {
    setBusy(true);
    try {
      await setOrderStatus(order.id, next, null, order.rowVersion);
      toast(t("statusDone"));
      onDone();
    } catch (error) {
      toast(toFormErrors(error, tKit("failed")).general ?? tKit("failed"), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      size="sm" variant="secondary" icon={ArrowEndIcon} loading={busy} onClick={() => void advance()}
      aria-label={t(`next.${forward}`)} data-tip={t(`next.${forward}`)} className="tip whitespace-nowrap"
    >
      {t(`short.${forward}`)}
    </Button>
  );
}
