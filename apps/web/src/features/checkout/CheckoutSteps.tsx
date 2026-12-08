import { useTranslations } from "next-intl";
import { CheckIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";

const STEPS = ["cart", "details", "confirmation"] as const;

/**
 * السلة › البيانات والدفع › التأكيد as a connected stepper: numbered discs (a tick once passed, flame for the current step) joined by
 * rails that fill as the customer moves on. The cart step links back to the cart while the order is not placed yet.
 */
export function CheckoutSteps({ current }: { current: 2 | 3 }) {
  const t = useTranslations("checkout.steps");

  return (
    <ol className="m-0 flex w-full max-w-2xl list-none items-center gap-2.5 p-0">
      {STEPS.map((step, index) => {
        const number = index + 1;
        const done = number < current;
        const active = number === current;
        const last = index === STEPS.length - 1;
        const label = (
          <span className="flex shrink-0 items-center gap-2">
            <span
              aria-hidden="true"
              className={`flex size-8 items-center justify-center rounded-full text-sm font-bold tabular-nums transition-colors ${
                active
                  ? "bg-flame text-white shadow-[0_8px_20px_-8px_var(--orange-glow)] ring-4 ring-orange/20"
                  : done
                    ? "bg-success text-white"
                    : "bg-sunken text-ink-muted ring-1 ring-line"
              }`}
            >
              {done ? <CheckIcon size={15} /> : number}
            </span>
            <span className={`whitespace-nowrap text-sm ${active ? "font-bold text-ink" : done ? "font-semibold text-ink" : "font-medium text-ink-muted"} ${active ? "" : "max-sm:sr-only"}`}>
              {t(step)}
            </span>
          </span>
        );
        return (
          <li key={step} aria-current={active ? "step" : undefined} className={`flex items-center gap-2.5 ${last ? "" : "flex-1"}`}>
            {done && step === "cart" && current === 2 ? (
              <Link href="/cart" className="rounded-full transition-opacity hover:opacity-80">{label}</Link>
            ) : (
              label
            )}
            {last ? null : (
              <span aria-hidden="true" className={`relative h-1 min-w-6 flex-1 overflow-hidden rounded-full ${done ? "bg-success" : "bg-line"}`}>
                {active ? <span className="absolute inset-y-0 start-0 w-1/2 rounded-full bg-orange" /> : null}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
