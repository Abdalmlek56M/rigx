import { cardClass } from "./Card";
import { ChevronDownIcon } from "./icons";

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  /** A YouTube embed address; the video loads only once the answer is opened. */
  embedUrl?: string;
}

interface FaqListProps {
  entries: FaqEntry[];
  videoTitle?: (question: string) => string;
  /** Plain rows for a list already inside a card; the default is one card per question. */
  plain?: boolean;
  /** Opens the first question initially so home/landing sections feel alive immediately. */
  defaultOpenFirst?: boolean;
}

/**
 * Elevated FAQ disclosure list: numbered badges, crisp circular chevron, open-state accent highlight, and lazy video embed.
 */
export function FaqList({ entries, videoTitle, plain = false, defaultOpenFirst = false }: FaqListProps) {
  return (
    <div className={plain ? "flex flex-col" : "flex flex-col gap-3"}>
      {entries.map((entry, index) => {
        const num = String(index + 1).padStart(2, "0");
        return (
          <details
            key={entry.id}
            open={defaultOpenFirst && index === 0 ? true : undefined}
            className={`group transition-colors ${
              plain
                ? "border-b border-line py-3.5 first:pt-1 last:border-b-0 last:pb-1"
                : `${cardClass({ padding: "md" })} hover:border-orange/40 open:border-orange/45 open:shadow-soft`
            }`}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3.5 text-[15px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              <span className="flex min-w-0 items-center gap-3">
                <span
                  dir="ltr"
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-sunken font-mono text-xs font-semibold text-ink-muted ring-1 ring-line transition-colors group-open:bg-flame group-open:text-white group-open:ring-transparent"
                >
                  {num}
                </span>
                <span className="leading-snug">{entry.question}</span>
              </span>
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sunken text-ink-muted ring-1 ring-line transition-all duration-200 group-open:rotate-180 group-open:bg-orange-soft group-open:text-orange-text group-open:ring-orange/30 motion-reduce:transition-none"
              >
                <ChevronDownIcon size={16} />
              </span>
            </summary>

            <div className="mt-3.5 border-t border-line/70 pt-3 ps-11">
              <p className="m-0 whitespace-pre-line text-sm leading-7 text-ink-muted">{entry.answer}</p>
              {entry.embedUrl ? (
                <iframe
                  src={entry.embedUrl}
                  title={videoTitle ? videoTitle(entry.question) : entry.question}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="mt-4 aspect-video w-full rounded-control border-0"
                />
              ) : null}
            </div>
          </details>
        );
      })}
    </div>
  );
}
