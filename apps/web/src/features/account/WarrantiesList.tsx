"use client";

import { useTranslations } from "next-intl";
import type { Schemas } from "@rigx/api-client";
import { ButtonLink } from "@/components/ui/Button";
import { DocumentIcon, ShieldIcon } from "@/components/ui/icons";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { WarrantyCertificate } from "@/features/warranty/WarrantyCertificate";
import { fillTemplate, whatsAppUrl } from "@/lib/contact";
import { fetchInvoices, fetchWarranties } from "./account-api";
import { invoiceTokenFor } from "./account-labels";
import type { AccountContact } from "./account-page";
import { EmptyState, LoadBoundary } from "./LoadBoundary";
import { useLoad } from "@/lib/hooks/use-load";

type Warranty = Schemas["WarrantyAccountView"];
type WhatsApp = Pick<AccountContact, "number" | "warrantyTemplate">;

/** The warranties, plus the invoices they can link to (a failed invoice list only drops the links). */
async function loadWarranties() {
  const [warranties, invoices] = await Promise.all([fetchWarranties(), fetchInvoices().catch(() => [])]);
  return { warranties, invoices };
}

function WarrantyCard({ warranty, invoiceToken, whatsApp }: { warranty: Warranty; invoiceToken: string | null; whatsApp: WhatsApp }) {
  const t = useTranslations("account.warranties");
  const text = fillTemplate(whatsApp.warrantyTemplate, { item: warranty.name, code: warranty.code, order: warranty.orderReference })
    || t("whatsAppMessage", { name: warranty.name, code: warranty.code });

  return (
    <WarrantyCertificate
      warranty={warranty}
      actions={
        invoiceToken || whatsApp.number ? (
          <>
            {invoiceToken ? <ButtonLink href={`/i/${invoiceToken}`} variant="secondary" size="sm" icon={DocumentIcon}>{t("invoice")}</ButtonLink> : null}
            {whatsApp.number ? <WhatsAppButton href={whatsAppUrl(whatsApp.number, text)} variant="outline" size="sm">{t("problem")}</WhatsAppButton> : null}
          </>
        ) : undefined
      }
    />
  );
}

/** "ضمان منتجاتي": every warranty on the account with its status, days left, invoice and a WhatsApp link for problems. */
export function WarrantiesList({ whatsApp }: { whatsApp: WhatsApp }) {
  const t = useTranslations("account.warranties");
  const { state, reload } = useLoad(loadWarranties);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="sr-only">{t("title")}</h2>
      <LoadBoundary state={state} reload={reload}>
        {({ warranties, invoices }) =>
          warranties.length === 0 ? (
            <EmptyState icon={ShieldIcon} message={t("empty")} action={<ButtonLink href="/warranty" variant="secondary" size="sm" icon={ShieldIcon}>{t("lookup")}</ButtonLink>} />
          ) : (
            <ul className="reveal-kids m-0 grid list-none items-stretch gap-4 p-0 xl:grid-cols-2">
              {warranties.map((warranty) => (
                <WarrantyCard key={warranty.code} warranty={warranty} invoiceToken={invoiceTokenFor(warranty, invoices)} whatsApp={whatsApp} />
              ))}
            </ul>
          )
        }
      </LoadBoundary>
    </div>
  );
}
