"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/Card";
import { FaqList } from "@/components/ui/FaqList";
import { fieldClass } from "@/components/ui/field-class";
import { GpuIcon, HelpIcon, MonitorIcon, SearchIcon, ShieldIcon, TruckIcon, WalletIcon, WrenchIcon } from "@/components/ui/icons";
import type { FaqGroup } from "./faq-groups";

function topicIcon(topic: string | null) {
  const text = (topic ?? "").toLowerCase();
  if (/شحن|توصيل|delivery|shipping/.test(text)) return TruckIcon;
  if (/ضمان|warranty|إرجاع|استرجاع|return/.test(text)) return ShieldIcon;
  if (/دفع|سعر|payment|price|تقسيط/.test(text)) return WalletIcon;
  if (/كارت|شاشة|gpu|graphics|monitor/.test(text)) return GpuIcon;
  if (/معالج|بورد|رام|تجميع|pc|cpu|build/.test(text)) return WrenchIcon;
  if (/قطع|parts|accessor/.test(text)) return MonitorIcon;
  return HelpIcon;
}

/** Interactive FAQ explorer on `/faq`: live search across questions & answers, topic filter pills, and grouped accordion cards. */
export function FaqExplorer({ groups }: { groups: readonly FaqGroup[] }) {
  const t = useTranslations("faq");
  const [selectedTopic, setSelectedTopic] = useState<string>("__all__");
  const [query, setQuery] = useState("");

  const totalQuestions = useMemo(
    () => groups.reduce((sum, group) => sum + group.entries.length, 0),
    [groups]
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return groups
      .filter((group) => selectedTopic === "__all__" || (group.topic ?? "__other__") === selectedTopic)
      .map((group) => ({
        ...group,
        entries: needle
          ? group.entries.filter(
              (entry) =>
                entry.question.toLowerCase().includes(needle)
                || entry.answer.toLowerCase().includes(needle)
            )
          : group.entries
      }))
      .filter((group) => group.entries.length > 0);
  }, [groups, selectedTopic, query]);

  if (groups.length === 0) {
    return (
      <Card padding="lg">
        <p role="status" className="m-0 text-center text-ink-muted">{t("empty")}</p>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 shadow-soft">
        <div className="relative">
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-3.5 flex items-center text-orange-text">
            <SearchIcon size={18} />
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={t("searchPlaceholder")}
            placeholder={t("searchPlaceholder")}
            className={`${fieldClass} ps-11`}
          />
        </div>

        {groups.length > 1 ? (
          <div role="group" className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-pressed={selectedTopic === "__all__"}
              onClick={() => setSelectedTopic("__all__")}
              className={`h-8 rounded-full border px-3.5 text-xs font-bold tabular-nums transition-colors ${
                selectedTopic === "__all__"
                  ? "border-orange bg-orange-soft text-orange-text"
                  : "border-line bg-paper text-ink-muted hover:border-input-line hover:text-ink"
              }`}
            >
              {t("allTopics", { count: totalQuestions })}
            </button>
            {groups.map((group) => {
              const key = group.topic ?? "__other__";
              const label = group.topic ?? t("other");
              const active = selectedTopic === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedTopic(key)}
                  className={`h-8 rounded-full border px-3.5 text-xs font-bold tabular-nums transition-colors ${
                    active
                      ? "border-orange bg-orange-soft text-orange-text"
                      : "border-line bg-paper text-ink-muted hover:border-input-line hover:text-ink"
                  }`}
                >
                  {label} ({group.entries.length})
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <Card padding="lg">
          <p role="status" className="m-0 text-center text-sm font-medium text-ink-muted">{t("noMatch")}</p>
        </Card>
      ) : (
        filtered.map((group, idx) => (
          <Card key={group.topic ?? ""} title={group.topic ?? t("other")} icon={topicIcon(group.topic)} padding="md" className="gap-1">
            <FaqList
              entries={group.entries}
              plain
              defaultOpenFirst={idx === 0}
              videoTitle={(question) => t("video", { question })}
            />
          </Card>
        ))
      )}
    </div>
  );
}
