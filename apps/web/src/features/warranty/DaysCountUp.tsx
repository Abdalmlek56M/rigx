"use client";

import { useTranslations } from "next-intl";
import { CountUp } from "@/components/ui/CountUp";

/** "120 يومًا" that counts up from zero the first time it scrolls into view (see `CountUp`). */
export function DaysCountUp({ days }: { days: number }) {
  const t = useTranslations("account.warranties");
  return <CountUp value={days} format={(value) => t("daysCount", { days: value })} />;
}
