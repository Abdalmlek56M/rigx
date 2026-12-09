"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { unwrap } from "@rigx/api-client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StarIcon } from "@/components/ui/icons";
import { textAreaClass } from "@/components/ui/field-class";
import { browserApi } from "@/lib/api/browser";

const SCORES = [1, 2, 3, 4, 5] as const;

/** One star: lit (flame, filled) up to the score, a quiet outline after it. */
function starClass(lit: boolean): string {
  return lit ? "bg-orange-soft text-orange ring-orange/40 [&_path]:fill-current" : "bg-sunken text-muted ring-line";
}

/** The score as five read-only stars beside "4/5". */
function Stars({ score }: { score: number }) {
  return (
    <span className="flex items-center gap-1" aria-hidden="true">
      {SCORES.map((value) => (
        <span key={value} className={`flex size-9 items-center justify-center rounded-[11px] ring-1 ${starClass(value <= score)}`}>
          <StarIcon size={18} />
        </span>
      ))}
    </span>
  );
}

/**
 * The delivered order's rating panel: one to five stars (a mouse previews the score) and an optional comment; once sent, or when the
 * order was already rated, the panel shows the stars it got.
 */
export function RatingForm({ token, canRate, score }: { token: string; canRate: boolean; score: number | null }) {
  const t = useTranslations("tracking.rating");
  const [chosen, setChosen] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState<number | null>(score);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (chosen === null) return;
    setBusy(true);
    setFailed(false);
    try {
      await unwrap(browserApi().POST("/api/v1/track/{token}/rating", {
        params: { path: { token } }, body: { score: chosen, comment: comment.trim() || null }
      }));
      setSent(chosen);
    } catch {
      setFailed(true);
    }
    setBusy(false);
  }

  if (sent !== null) {
    return (
      <Card title={t("title")} icon={StarIcon}>
        <p role="status" className="m-0 flex flex-wrap items-center gap-3 text-sm font-semibold text-ink">
          <Stars score={sent} />
          <span>{score === null ? t("thanks") : t("already")} <b dir="ltr" className="font-mono">{sent}/5</b></span>
        </p>
      </Card>
    );
  }
  if (!canRate) return null;
  const shown = hovered ?? chosen ?? 0;

  return (
    <Card title={t("title")} icon={StarIcon}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
          <legend className="mb-3 p-0 text-sm leading-6 text-ink-muted">{t("lead")}</legend>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-1.5" onMouseLeave={() => setHovered(null)}>
              {SCORES.map((value) => (
                <label key={value} className="relative" onMouseEnter={() => setHovered(value)}>
                  <input
                    type="radio" name="score" value={value} checked={chosen === value} onChange={() => setChosen(value)}
                    aria-label={t("star", { value })} className="peer sr-only"
                  />
                  <span
                    className={`press flex size-12 cursor-pointer items-center justify-center rounded-[14px] ring-1 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange motion-reduce:transition-none ${starClass(value <= shown)}`}
                  >
                    <StarIcon size={22} />
                  </span>
                </label>
              ))}
            </div>
            {shown > 0 ? <b dir="ltr" className="type-figure text-[18px]">{shown}/5</b> : null}
          </div>
        </fieldset>
        <textarea
          name="comment" aria-label={t("comment")} placeholder={t("comment")} rows={3} value={comment} onChange={(event) => setComment(event.target.value)}
          className={textAreaClass}
        />
        {failed ? <p role="alert" className="m-0 text-sm text-error-text">{t("failed")}</p> : null}
        <Button type="submit" variant="primary" icon={StarIcon} loading={busy} disabled={chosen === null} className="self-start">{t("submit")}</Button>
      </form>
    </Card>
  );
}
