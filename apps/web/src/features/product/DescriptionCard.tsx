import { useTranslations } from "next-intl";
import { SECTION_PANEL, SectionHead } from "@/components/ui/SectionHead";
import { DocumentIcon } from "@/components/ui/icons";
import { descriptionParagraphs } from "./description";

/** The owner's description of the item, in readable paragraphs. */
export function DescriptionCard({ text }: { text: string }) {
  const t = useTranslations("product");
  return (
    <section aria-labelledby="product-description" className={SECTION_PANEL}>
      <SectionHead id="product-description" icon={<DocumentIcon size={22} />} title={t("description")} />
      <div className="flex max-w-3xl flex-col gap-3">
        {descriptionParagraphs(text).map((paragraph, index) => (
          <p key={index} dir="auto" className="m-0 whitespace-pre-line text-[15px] leading-8 [overflow-wrap:anywhere]">{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
