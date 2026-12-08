"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { unwrap } from "@rigx/api-client";
import { browserApi } from "@/lib/api/browser";
import { formatDateTime } from "@/lib/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { fetchSessions } from "./account-api";
import { LogoutIcon, ShieldIcon } from "@/components/ui/icons";
import { ConfirmButton } from "./ConfirmButton";
import { LoadBoundary } from "./LoadBoundary";
import { useLoad } from "@/lib/hooks/use-load";

/** The devices signed in to this account: sign one out, or all the others at once. */
export function SessionsList({ hideHeading = false }: { hideHeading?: boolean } = {}) {
  const t = useTranslations("account.profile.sessions");
  const locale = useLocale();
  const { state, reload } = useLoad(fetchSessions);
  const [failed, setFailed] = useState(false);

  async function run(action: () => Promise<unknown>) {
    setFailed(false);
    try {
      await action();
      reload();
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {!hideHeading ? <h3 className="m-0 type-section-title">{t("title")}</h3> : null}
      {failed ? <p role="alert" className="m-0 text-sm text-error-text">{t("failed")}</p> : null}
      <LoadBoundary state={state} reload={reload}>
        {(sessions) => (
          <>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {sessions.map((session) => (
                <li
                  key={session.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-control border p-3.5 ${
                    session.isCurrent ? "border-orange/35 bg-orange-soft/35" : "border-line bg-paper/60"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${session.isCurrent ? "border-orange/40 bg-surface text-orange-text" : "border-line bg-surface text-ink-muted"}`}>
                      <ShieldIcon size={18} />
                    </span>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink">
                        <span>{session.browser} — {session.device}</span>
                        {session.isCurrent ? <StatusBadge tone="success">{t("current")}</StatusBadge> : null}
                      </span>
                      <span className="text-xs font-medium tabular-nums text-ink-muted">
                        {t("lastActive")} {formatDateTime(session.lastActivityAtUtc, locale)}
                      </span>
                    </div>
                  </div>
                  {session.isCurrent ? null : (
                    <ConfirmButton iconOnly label={t("signOut")} icon={LogoutIcon} onConfirm={() => void run(() => unwrap(browserApi().DELETE("/api/v1/identity/sessions/{id}", { params: { path: { id: session.id } } })))} />
                  )}
                </li>
              ))}
            </ul>
            {sessions.some((session) => !session.isCurrent) ? (
              <div className="pt-1">
                <ConfirmButton label={t("signOutOthers")} icon={LogoutIcon} onConfirm={() => void run(() => unwrap(browserApi().DELETE("/api/v1/identity/sessions/others")))} />
              </div>
            ) : null}
          </>
        )}
      </LoadBoundary>
    </div>
  );
}
