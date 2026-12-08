"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { unwrap } from "@rigx/api-client";
import { BellIcon } from "@/components/ui/icons";
import { browserApi } from "@/lib/api/browser";
import { fetchNewDeviceAlerts } from "./account-api";
import { LoadBoundary } from "./LoadBoundary";
import { useLoad } from "@/lib/hooks/use-load";

function Toggle({ initial }: { initial: boolean }) {
  const t = useTranslations("account.profile.alerts");
  const [enabled, setEnabled] = useState(initial);
  const [failed, setFailed] = useState(false);

  async function change(next: boolean) {
    setFailed(false);
    try {
      const saved = await unwrap(browserApi().PUT("/api/v1/identity/settings/new-device-alerts", { body: { enabled: next } }));
      setEnabled(saved?.enabled ?? next);
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-control border border-line bg-paper/65 px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-orange/45">
        <span className="flex items-center gap-2.5">
          <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-orange-text border border-line">
            <BellIcon size={16} />
          </span>
          <span>{t("label")}</span>
        </span>
        <input type="checkbox" checked={enabled} onChange={(event) => void change(event.target.checked)} className="h-[18px] w-[18px] shrink-0 accent-orange" />
      </label>
      {failed ? <p role="alert" className="m-0 text-sm text-error-text">{t("failed")}</p> : null}
    </div>
  );
}

/** "ابعتلي إيميل لما حد يدخل من جهاز جديد". */
export function NewDeviceAlerts() {
  const { state, reload } = useLoad(fetchNewDeviceAlerts);
  return <LoadBoundary state={state} reload={reload}>{(setting) => <Toggle initial={setting.enabled} />}</LoadBoundary>;
}
