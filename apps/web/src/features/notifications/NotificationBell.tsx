"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { unwrap, type Schemas } from "@rigx/api-client";
import { HEADER_ICON_BUTTON } from "@/components/layout/nav-links";
import { Button, IconButton } from "@/components/ui/Button";
import { CountBadge } from "@/components/ui/CountBadge";
import { cardClass } from "@/components/ui/Card";
import { BellIcon, BoxIcon, CheckIcon, InboxIcon, RefreshIcon, TruckIcon } from "@/components/ui/icons";
import { useSession } from "@/features/auth/use-session";
import { Link } from "@/i18n/navigation";
import { browserApi } from "@/lib/api/browser";
import { required } from "@/lib/api/required";
import { formatDateTime } from "@/lib/format";
import { useDismiss } from "@/lib/hooks/use-dismiss";
import { notificationHref, notificationIconKey, notificationText, unreadBadge, type NotificationIconKey } from "./notification-rules";

type Feed = Schemas["CustomerNotificationFeed"];
type Entry = Schemas["CustomerNotificationView"];

const ENTRY_ICONS = { order: TruckIcon, stock: BoxIcon, reply: InboxIcon, other: BellIcon } as const satisfies Record<NotificationIconKey, unknown>;

const fetchFeed = () => required(unwrap(browserApi().GET("/api/v1/account/notifications")));

/** The header bell, only for signed-in visitors. */
export function NotificationBell() {
  const session = useSession();
  return session.status === "signedIn" ? <Bell /> : null;
}

/**
 * Bell with the unread count; the panel lists the newest entries (order status changes, back-in-stock, the store's replies). Opening an
 * entry marks it read. Read when the page loads and again each time the panel opens (no polling). On a phone the panel is as wide as
 * the screen (less its gutters) instead of hanging off the bell; from `sm` it hangs under the bell, on its end side.
 */
function Bell() {
  const t = useTranslations("notifications");
  const [feed, setFeed] = useState<Feed | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const refresh = useCallback(
    () => fetchFeed().then((next) => { setFeed(next); setFailed(false); }, () => setFailed(true)),
    []
  );
  useEffect(() => {
    void refresh();
  }, [refresh]);

  function toggle() {
    if (!open) void refresh();
    setOpen(!open);
  }

  async function markAllRead() {
    await unwrap(browserApi().POST("/api/v1/account/notifications/read-all")).catch(() => undefined);
    await refresh();
  }

  function opened(entry: Entry) {
    setOpen(false);
    if (entry.read) return;
    void unwrap(browserApi().POST("/api/v1/account/notifications/{id}/read", { params: { path: { id: entry.id } } }))
      .catch(() => undefined)
      .then(refresh);
  }

  const unread = feed?.unreadCount ?? 0;
  const badge = unreadBadge(unread);

  return (
    <div ref={ref} className="relative">
      <button
        type="button" aria-expanded={open} aria-haspopup="true" onClick={toggle}
        aria-label={unread > 0 ? t("bellUnread", { count: unread }) : t("bell")}
        className={`relative ${HEADER_ICON_BUTTON}`}
      >
        <BellIcon />
        {badge ? (
          <CountBadge>{badge}</CountBadge>
        ) : null}
      </button>
      {open ? (
        <div className={`mega-in absolute end-0 top-full z-50 mt-2 flex w-[380px] flex-col overflow-hidden max-sm:fixed max-sm:inset-x-3 max-sm:top-auto max-sm:w-auto ${cardClass({ padding: "none" })} rounded-panel text-ink shadow-lift`}>
          <div className="flex items-center gap-3 border-b border-line bg-sunken/60 px-4 py-3">
            <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-flame text-white shadow-[0_8px_18px_-10px_var(--orange-glow)]"><BellIcon size={18} /></span>
            <h2 className="m-0 type-section-title">{t("title")}</h2>
            {badge ? <span className="rounded-full bg-orange-soft px-2 py-0.5 text-xs font-bold tabular-nums text-orange-text">{badge}</span> : null}
            {unread > 0 ? (
              <IconButton icon={CheckIcon} label={t("markAll")} variant="ghost" size="sm" className="ms-auto" onClick={() => void markAllRead()} />
            ) : null}
          </div>
          <Entries feed={feed} failed={failed} onOpen={opened} onRetry={() => void refresh()} />
        </div>
      ) : null}
    </div>
  );
}

function Entries({ feed, failed, onOpen, onRetry }: { feed: Feed | null; failed: boolean; onOpen: (entry: Entry) => void; onRetry: () => void }) {
  const t = useTranslations("notifications");
  const locale = useLocale();

  if (failed && !feed) {
    return (
      <p role="alert" className="m-3 flex flex-wrap items-center gap-2 rounded-[14px] bg-error/8 px-3.5 py-3 text-sm font-medium text-ink ring-1 ring-error/25">
        {t("failed")}
        <Button variant="ghost" size="sm" icon={RefreshIcon} onClick={onRetry}>{t("retry")}</Button>
      </p>
    );
  }
  if (!feed) {
    return (
      <div aria-busy="true" className="flex flex-col gap-2 p-3">
        <span className="sr-only">{t("loading")}</span>
        {[0, 1].map((index) => <span key={index} aria-hidden="true" className="h-16 animate-pulse rounded-[14px] bg-sunken" />)}
      </div>
    );
  }
  if (feed.items.length === 0) {
    return (
      <div className="m-3 flex flex-col items-center gap-2.5 rounded-[18px] bg-sunken/70 px-4 py-6 text-center ring-1 ring-line">
        <span aria-hidden="true" className="icon-tile size-12 rounded-full"><BellIcon size={22} /></span>
        <p className="m-0 text-sm font-semibold text-ink">{t("empty")}</p>
      </div>
    );
  }

  return (
    <ul className="m-0 flex max-h-[min(440px,70vh)] list-none flex-col gap-1.5 overflow-y-auto p-2.5">
      {feed.items.map((entry) => {
        const text = notificationText(entry);
        const href = notificationHref(entry);
        const EntryIcon = ENTRY_ICONS[notificationIconKey(entry)];
        const body = (
          <>
            <span aria-hidden="true" className={`flex size-9 shrink-0 items-center justify-center rounded-[11px] ${entry.read ? "bg-surface text-ink-muted ring-1 ring-line" : "bg-flame text-white"}`}>
              <EntryIcon size={17} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span dir="auto" className={`text-sm leading-snug [unicode-bidi:plaintext] ${entry.read ? "text-ink-muted" : "font-bold"}`}>
                {entry.read ? null : <span className="sr-only">{t("unread")} </span>}
                {t(text.key, text.values)}
              </span>
              <span className="text-xs text-ink-muted">{formatDateTime(entry.createdAtUtc, locale)}</span>
            </span>
            {entry.read ? null : <span aria-hidden="true" className="mt-3 size-2 shrink-0 rounded-full bg-orange" />}
          </>
        );
        const row = `flex w-full items-start gap-3 rounded-[14px] px-3 py-2.5 text-start ring-1 transition-colors ${entry.read ? "bg-sunken/50 ring-line" : "bg-orange-soft/60 ring-orange/30"}`;
        return (
          <li key={entry.id}>
            {href ? (
              <Link href={href} onClick={() => onOpen(entry)} className={`${row} hover:ring-orange/60`}>{body}</Link>
            ) : (
              <div className={row}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
