import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FaqList } from "@/components/ui/FaqList";
import { ConditionBadge } from "@/components/ui/ConditionBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SECTION_PANEL, SectionHead } from "@/components/ui/SectionHead";
import { HelpIcon } from "@/components/ui/icons";
import { categoryHref } from "@/components/layout/nav-links";
import { BrandMark } from "@/features/catalog/BrandMark";
import { metaDescription, productDescription } from "@/features/product/description";
import { DescriptionCard } from "@/features/product/DescriptionCard";
import { Gallery } from "@/features/product/Gallery";
import { ProductInfoBoxes } from "@/features/product/ProductInfoBoxes";
import { PurchasePanel } from "@/features/product/PurchasePanel";
import { cardPrice } from "@/features/product/price-options";
import { RelatedItems } from "@/features/product/RelatedItems";
import { SoldOutAlternatives } from "@/features/product/SoldOutAlternatives";
import { loadRelatedItems } from "@/features/product/load-related-items";
import { SpecsTable } from "@/features/product/SpecsTable";
import { loadItem } from "@/features/product/load-item";
import { soldOutAlternatives } from "@/features/product/related-items";
import { specRows } from "@/features/product/spec-rows";
import { JsonLd } from "@/components/seo/JsonLd";
import { Link, permanentRedirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { categoryPath, effectiveSpecs } from "@/lib/categories";
import { localizedName } from "@/lib/localized-name";
import { parseCondition } from "@/lib/condition";
import { siteUrl, whatsAppNumber } from "@/lib/contact";
import { mediaUrl } from "@/lib/media";
import { openGraphBase, organizationId, pageSeo } from "@/lib/seo/page-seo";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo/structured-data";
import { absoluteUrl, localizedPath, productPath } from "@/lib/seo/urls";
import { loadItemFaqs } from "@/lib/faqs";
import { loadStorefront } from "@/lib/storefront";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  setRequestLocale(locale);
  const item = await loadItem(slug);
  if (!item) return {};
  const t = await getTranslations({ locale, namespace: "common.condition" });
  const condition = parseCondition(item.condition);
  const title = condition ? `${item.modelName} — ${t(condition)}` : item.modelName;
  const photo = item.photos[0];
  const text = productDescription(item, locale);
  // Without the owner's text the page keeps the site's own description.
  const described = text ? { description: metaDescription(text) } : {};
  return {
    title,
    ...described,
    ...(await pageSeo(locale, productPath(item.slug))),
    openGraph: { ...openGraphBase(locale), ...described, title, url: localizedPath(locale, productPath(item.slug)), ...(photo ? { images: [{ url: mediaUrl(photo.storageKey), alt: item.modelName }] } : {}) }
  };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const item = await loadItem(slug);
  const condition = parseCondition(item?.condition);
  if (!item || !condition) notFound();
  // Upper case, an RX code or a slug from before a rename in the URL: send it to the one canonical address.
  if (slug !== item.slug) permanentRedirect({ href: productPath(item.slug), locale });

  const t = await getTranslations("product");
  const storefront = await loadStorefront();
  const trail = item.categoryId ? categoryPath(storefront.categoryTree, item.categoryId) : [];
  const [faqs, related] = await Promise.all([
    loadItemFaqs(item.code),
    loadRelatedItems({ code: item.code, categoryId: item.categoryId }, trail, storefront.showSoldOut)
  ]);
  const moreHref = trail.at(-1) ? categoryHref(trail.at(-1)!.slug) : "/products";
  const defs = item.categoryId ? effectiveSpecs(storefront.categoryTree, item.categoryId) : [];
  const brand = item.brandId ? storefront.brands.find((entry) => entry.id === item.brandId) : undefined;
  const soldOut = item.available <= 0;
  const url = absoluteUrl(localizedPath(locale, productPath(item.slug)));
  const description = productDescription(item, locale);
  const structuredData = [
    productJsonLd({
      name: item.modelName, url, images: item.photos.map((photo) => absoluteUrl(mediaUrl(photo.storageKey))), price: cardPrice(item),
      available: !soldOut, condition, sku: item.code, category: trail.at(-1) ? localizedName(trail.at(-1)!, locale) : undefined, brand: brand?.name,
      description: description ? metaDescription(description, 5000) : undefined,
      organizationId: organizationId(), returnPolicyUrl: absoluteUrl(localizedPath(locale, "/policies/returns"))
    }),
    breadcrumbJsonLd([
      { name: t("home"), url: absoluteUrl(localizedPath(locale, "/")) },
      ...trail.map((node) => ({ name: localizedName(node, locale), url: absoluteUrl(localizedPath(locale, `/products?category=${encodeURIComponent(node.slug)}`)) })),
      { name: item.modelName }
    ])
  ];
  const availability = soldOut ? t("soldOut") : condition === "Used" ? t("availableUsed") : t("availableNew", { count: item.available });

  const heading = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {brand ? (
          <Link
            href={`/products?brand=${encodeURIComponent(brand.slug)}`}
            title={t("brandLink", { brand: brand.name })}
            className="inline-flex h-7 items-center gap-1.5 rounded-full bg-violet-soft px-3 text-[13px] font-semibold text-violet-text transition-colors hover:bg-violet hover:text-white"
          >
            <BrandMark logoStorageKey={brand.logoStorageKey} />
            <span dir="ltr">{brand.name}</span>
          </Link>
        ) : null}
        <ConditionBadge condition={condition} />
        <StatusBadge tone={soldOut ? "neutral" : "success"}>{availability}</StatusBadge>
      </div>
      <h1 className="m-0 type-block-title"><bdi dir="ltr">{item.modelName}</bdi></h1>
    </div>
  );

  return (
    <div className="pb-44 md:pb-0">
      <JsonLd data={structuredData} />
      <div className="shell pt-4 md:pt-6">
        <Breadcrumb
          items={[{ label: t("home"), href: "/" }, ...trail.map((node) => ({ label: localizedName(node, locale), href: `/products?category=${encodeURIComponent(node.slug)}` })), { label: item.modelName }]}
          label={t("breadcrumb")}
          currentDir="ltr"
          className="w-fit max-w-full rounded-[18px] border border-line bg-surface px-1.5 py-1 shadow-soft"
        />
      </div>

      {/* Gallery and details on the start side; on a tall enough screen the buy box on the end side stays in view while the details scroll by. */}
      <div className="grid shell items-start gap-5 pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(380px,440px)] lg:gap-6">
        <Gallery photos={item.photos} alt={item.modelName} favourite={{ code: item.code, modelName: item.modelName }} className="lg:col-start-1 lg:row-start-1" />
        <PurchasePanel
          className="lg:col-start-2 lg:[@media(min-height:820px)]:sticky lg:[@media(min-height:820px)]:top-24 lg:row-span-2 lg:row-start-1"
          header={heading}
          item={{
            code: item.code,
            modelName: item.modelName,
            condition,
            warrantyLabel: item.warrantyLabel,
            thumbnailStorageKey: item.photos[0]?.thumbnailStorageKey ?? null,
            available: item.available,
            prices: item.prices,
            priceOptions: item.priceOptions
          }}
          whatsApp={{ number: whatsAppNumber(storefront.contactLinks), template: storefront.whatsAppTemplates.product }}
          pageUrl={siteUrl(storefront.domain, productPath(item.slug))}
        />
        <div className="flex min-w-0 flex-col gap-5 lg:col-start-1 lg:row-start-2">
          {soldOut ? <SoldOutAlternatives items={soldOutAlternatives(related)} /> : null}
          <SpecsTable rows={specRows(item.specs, defs, { yes: t("specValue.yes"), no: t("specValue.no") })} />
          {description ? <DescriptionCard text={description} /> : null}
          <ProductInfoBoxes warrantyLabel={item.warrantyLabel} storefront={storefront} />
          {faqs.length > 0 ? (
            <section aria-labelledby="product-faqs" className={SECTION_PANEL}>
              <SectionHead id="product-faqs" icon={<HelpIcon size={22} />} title={t("faqs")} />
              <FaqList entries={faqs} plain />
            </section>
          ) : null}
        </div>
      </div>

      <RelatedItems items={related} moreHref={moreHref} />
    </div>
  );
}
