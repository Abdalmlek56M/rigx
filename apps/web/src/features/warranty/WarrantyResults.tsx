import { getTranslations } from "next-intl/server";
import type { Schemas } from "@rigx/api-client";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { fillTemplate, whatsAppUrl } from "@/lib/contact";
import { WarrantyCertificate } from "./WarrantyCertificate";

export interface WarrantyWhatsApp {
  number: string | null;
  template: string;
}

/** The warranty of every item the search matched, one certificate each, with a WhatsApp link to report a problem. */
export async function WarrantyResults({ items, whatsApp }: { items: Schemas["WarrantyPublicView"][]; whatsApp: WarrantyWhatsApp }) {
  const t = await getTranslations("account.warranties");

  return (
    <ul className={`m-0 grid list-none items-stretch gap-4 p-0 ${items.length > 1 ? "lg:grid-cols-2" : ""}`}>
      {items.map((item) => {
        const text = fillTemplate(whatsApp.template, { item: item.name, code: item.code }) || t("whatsAppMessage", { name: item.name, code: item.code });
        return (
          <WarrantyCertificate
            key={item.code}
            warranty={item}
            actions={whatsApp.number ? <WhatsAppButton href={whatsAppUrl(whatsApp.number, text)} variant="outline" size="sm">{t("problem")}</WhatsAppButton> : undefined}
          />
        );
      })}
    </ul>
  );
}
