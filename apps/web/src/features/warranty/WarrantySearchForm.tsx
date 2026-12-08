"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { SearchIcon } from "@/components/ui/icons";
import { useRouter } from "@/i18n/navigation";
import { lookupHref } from "./warranty-query";

/** The code / serial search in the warranty panel; puts `?q=` in the URL so results are shareable. */
export function WarrantySearchForm({ initial }: { initial: string }) {
  const t = useTranslations("warranty");
  const router = useRouter();
  const [text, setText] = useState(initial);

  function submit(event: FormEvent) {
    event.preventDefault();
    router.push(lookupHref(text));
  }

  return (
    <form onSubmit={submit} role="search" className="flex w-full flex-col gap-2.5">
      <label htmlFor="warranty-q" className="sr-only">{t("label")}</label>
      <div className="flex flex-col gap-2 rounded-[20px] bg-surface/80 p-2 ring-1 ring-line backdrop-blur transition-shadow focus-within:ring-2 focus-within:ring-orange sm:flex-row">
        <div className="flex-1">
          <input
            id="warranty-q"
            type="search"
            value={text}
            maxLength={64}
            required
            autoComplete="off"
            dir="ltr"
            aria-describedby="warranty-hint"
            placeholder={t("placeholder")}
            onChange={(event) => setText(event.target.value)}
            className="h-13 w-full rounded-[14px] bg-transparent px-4 text-start font-mono text-[15px] tracking-wide text-ink outline-none placeholder:text-muted"
          />
        </div>
        <Button type="submit" variant="accent" icon={SearchIcon} className="h-13 shrink-0 px-7 text-[15px]">{t("submit")}</Button>
      </div>
      <p id="warranty-hint" className="m-0 text-[13px] leading-6 text-ink-muted">{t("hint")}</p>
    </form>
  );
}
