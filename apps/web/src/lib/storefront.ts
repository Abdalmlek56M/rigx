import "server-only";
import { unwrap, type Schemas } from "@rigx/api-client";
import { createServerApi } from "./api/server";
import { freeShippingMinimum } from "@/features/cart/free-shipping";
import type { CategoryNode } from "./categories";

export interface ContactLink {
  platform: string;
  value: string;
  showOnSite: boolean;
  showInFloatingButton: boolean;
}
/** Published items with a piece for sale in a category and every sub-category under it, by condition. */
export type CategoryCounts = { new: number; used: number };
/**
 * A menu category. `image` is the uploaded category picture (often a transparent PNG), null when there is none; `icon` is the
 * owner-picked key from the ready icon set, null when none was picked; `counts` covers the category and its sub-categories.
 */
export type MenuCategory = {
  id: string; name: string; nameEn?: string | null; slug: string; image: string | null; icon: string | null; counts: CategoryCounts;
  children: MenuCategory[];
};
/** An active brand (catalog filter, product page). */
export type Brand = { id: string; name: string; slug: string; logoStorageKey: string | null };

export interface PaymentMethods {
  cash: boolean;
  instaPay: boolean;
  wallet: boolean;
}

/** WhatsApp message templates from settings; empty when the owner cleared one (pages then use their own wording). */
export interface WhatsAppTemplates {
  general: string;
  product: string;
  build: string;
  order: string;
  warranty: string;
}

/** Checkout rules from settings: who may order, the minimum, lead-source chips and what is paid upfront. */
export interface CheckoutSettings {
  guestCheckoutEnabled: boolean;
  minimumOrderAmount: number;
  leadSources: string[];
  /** Orders above this subtotal also pay a deposit of `depositPercent` percent upfront. */
  depositThreshold: number;
  depositPercent: number;
  shippingPaidUpfront: boolean;
  instaPayAddress: string | null;
  walletNumber: string | null;
  /** The owner's words on how to pay by transfer or wallet (plain text, may have several lines); null = nothing to show. */
  transferInstructions: string | null;
  /** Orders from this total (after discounts, before shipping) ship free; null while free shipping is off. */
  freeShippingMinimum: number | null;
}

export interface HomeBanner {
  id: string;
  visible: boolean;
  badgeAr: string | null;
  badgeEn: string | null;
  titleAr: string;
  titleEn: string | null;
  bodyAr: string | null;
  bodyEn: string | null;
  ctaAr: string;
  ctaEn: string | null;
  href: string;
  imageUrl: string | null;
  theme: "obsidian" | "flame" | "electric";
}

export interface HeroShortcut {
  id: string;
  visible: boolean;
  titleAr: string;
  titleEn: string | null;
  bodyAr: string | null;
  bodyEn: string | null;
  href: string;
  icon: string;
  accent: boolean;
}

export interface StorefrontData {
  storeName: string;
  announcementText: string | null;
  englishEnabled: boolean;
  contactLinks: ContactLink[];
  email: string | null;
  domain: string | null;
  whatsAppHours: string | null;
  pickupEnabled: boolean;
  payment: PaymentMethods;
  whatsAppTemplates: WhatsAppTemplates;
  checkout: CheckoutSettings;
  showSoldOut: boolean;
  homepageSections: { key: string; visible: boolean }[];
  /** Null until customized in Admin Homefront Studio (Storefront uses built-in RIGX defaults when null). */
  homeBanners: HomeBanner[] | null;
  /** Null until customized in Admin Homefront Studio (Storefront uses built-in 4 paths when null). */
  heroShortcuts: HeroShortcut[] | null;
  categories: MenuCategory[];
  /** Every effectively active category with ids and specs (catalog filters, breadcrumbs, spec names). */
  categoryTree: CategoryNode[];
  /** The active brands, by name. */
  brands: Brand[];
}

const FALLBACK: StorefrontData = {
  storeName: "RIGX",
  announcementText: null,
  englishEnabled: false,
  contactLinks: [],
  email: null,
  domain: null,
  whatsAppHours: null,
  pickupEnabled: false,
  payment: { cash: false, instaPay: false, wallet: false },
  whatsAppTemplates: { general: "", product: "", build: "", order: "", warranty: "" },
  checkout: {
    guestCheckoutEnabled: false, minimumOrderAmount: 0, leadSources: [], depositThreshold: 0, depositPercent: 0,
    shippingPaidUpfront: false, instaPayAddress: null, walletNumber: null, transferInstructions: null, freeShippingMinimum: null
  },
  showSoldOut: true,
  homepageSections: [],
  homeBanners: null,
  heroShortcuts: null,
  categories: [],
  categoryTree: [],
  brands: []
};

let failureLogged = false;

function logOnce(error: unknown) {
  if (failureLogged) return;
  failureLogged = true;
  console.warn("Storefront data unavailable, using defaults:", error instanceof Error ? error.message : error);
}

const NO_COUNTS: CategoryCounts = { new: 0, used: 0 };
type OwnCounts = ReadonlyMap<string, CategoryCounts>;

/** A category's own counts plus those of every active sub-category, hidden from the menu or not (the category page lists them all). */
function totalCounts(category: Schemas["CategoryView"], own: OwnCounts): CategoryCounts {
  return category.children
    .filter((child) => child.isEffectivelyActive)
    .map((child) => totalCounts(child, own))
    .reduce((sum, counts) => ({ new: sum.new + counts.new, used: sum.used + counts.used }), own.get(category.id) ?? NO_COUNTS);
}

function toMenu(categories: Schemas["CategoryView"][], own: OwnCounts): MenuCategory[] {
  return categories
    .filter((c) => c.showInMenu && c.isEffectivelyActive)
    .map((c) => ({
      id: c.id, name: c.name, nameEn: c.nameEn ?? null, slug: c.slug, image: c.iconStorageKey ?? null, icon: c.iconKey ?? null,
      counts: totalCounts(c, own), children: toMenu(c.children, own)
    }));
}

/** The per-category item counts; an empty map when they cannot be read, so the menu still shows (without numbers). */
async function loadCategoryCounts(api: ReturnType<typeof createServerApi>): Promise<OwnCounts> {
  try {
    const rows = (await unwrap(api.GET("/api/v1/store/category-counts"))) ?? [];
    return new Map(rows.map((row) => [row.categoryId, { new: row.new, used: row.used }]));
  } catch (error) {
    logOnce(error);
    return new Map();
  }
}

function toTree(categories: Schemas["CategoryView"][]): CategoryNode[] {
  return categories
    .filter((c) => c.isEffectivelyActive)
    .map((c) => ({
      id: c.id,
      parentId: c.parentId,
      name: c.name,
      nameEn: c.nameEn ?? null,
      slug: c.slug,
      icon: c.iconKey ?? null,
      specs: c.specs.map((s) => ({ key: s.key, name: s.name, options: s.options ?? [], unit: s.unit ?? null, isFilter: s.isFilter, type: s.type })),
      children: toTree(c.children)
    }));
}

function toContactLinks(links: Schemas["ContactLink"][]): ContactLink[] {
  return links.flatMap((l) =>
    l.platform && l.value
      ? [{ platform: l.platform, value: l.value, showOnSite: l.showOnSite ?? true, showInFloatingButton: l.showInFloatingButton ?? false }]
      : []
  );
}

/** Settings and menu for the layout. Never throws: when the API is down the safe defaults are returned. */
export async function loadStorefront(): Promise<StorefrontData> {
  try {
    const api = createServerApi();
    const [settings, categories, brands, counts] = await Promise.all([
      unwrap(api.GET("/api/v1/storefront/settings")),
      unwrap(api.GET("/api/v1/catalog/categories")),
      unwrap(api.GET("/api/v1/catalog/brands")),
      loadCategoryCounts(api)
    ]);
    if (!settings || !categories || !brands) throw new Error("Empty storefront response.");
    const info = settings.storeInfo;
    return {
      storeName: info.name || FALLBACK.storeName,
      announcementText: settings.controls.announcementText?.trim() || null,
      englishEnabled: settings.language.englishEnabled ?? false,
      contactLinks: toContactLinks(settings.contactLinks),
      email: info.email?.trim() || null,
      domain: info.domain?.trim() || null,
      whatsAppHours: info.whatsAppHours?.trim() || null,
      pickupEnabled: settings.shipping.pickupEnabled ?? false,
      payment: {
        cash: settings.payment.cashOnDeliveryEnabled ?? false,
        instaPay: settings.payment.instaPayEnabled ?? false,
        wallet: settings.payment.walletEnabled ?? false
      },
      whatsAppTemplates: {
        general: settings.whatsAppTemplates.general?.trim() ?? "",
        product: settings.whatsAppTemplates.product?.trim() ?? "",
        build: settings.whatsAppTemplates.build?.trim() ?? "",
        order: settings.whatsAppTemplates.order?.trim() ?? "",
        warranty: settings.whatsAppTemplates.warranty?.trim() ?? ""
      },
      checkout: {
        guestCheckoutEnabled: settings.controls.guestCheckoutEnabled ?? false,
        minimumOrderAmount: settings.controls.minimumOrderAmount ?? 0,
        leadSources: settings.leadSources,
        depositThreshold: settings.payment.depositThreshold ?? 0,
        depositPercent: settings.payment.depositPercent ?? 0,
        shippingPaidUpfront: settings.payment.shippingPaidUpfront ?? false,
        instaPayAddress: settings.payment.instaPayAddress?.trim() || null,
        walletNumber: settings.payment.walletNumber?.trim() || null,
        transferInstructions: settings.payment.transferInstructions?.trim() || null,
        freeShippingMinimum: freeShippingMinimum(settings.shipping.freeShippingEnabled, settings.shipping.freeShippingMinimum)
      },
      showSoldOut: settings.controls.showSoldOut ?? true,
      homepageSections: (settings.controls.homepageSections ?? []).map((s) => ({ key: s.key ?? "", visible: s.visible ?? true })),
      homeBanners: settings.controls.homeBanners
        ? settings.controls.homeBanners.map((b, idx) => ({
            id: b.id || `banner-${idx + 1}`,
            visible: b.visible ?? true,
            badgeAr: b.badgeAr ?? null,
            badgeEn: b.badgeEn ?? null,
            titleAr: b.titleAr ?? "",
            titleEn: b.titleEn ?? null,
            bodyAr: b.bodyAr ?? null,
            bodyEn: b.bodyEn ?? null,
            ctaAr: b.ctaAr ?? "",
            ctaEn: b.ctaEn ?? null,
            href: b.href || "/products",
            imageUrl: b.imageUrl ?? null,
            theme: b.theme === "flame" || b.theme === "electric" ? b.theme : "obsidian"
          }))
        : null,
      heroShortcuts: settings.controls.heroShortcuts
        ? settings.controls.heroShortcuts.map((s, idx) => ({
            id: s.id || `shortcut-${idx + 1}`,
            visible: s.visible ?? true,
            titleAr: s.titleAr ?? "",
            titleEn: s.titleEn ?? null,
            bodyAr: s.bodyAr ?? null,
            bodyEn: s.bodyEn ?? null,
            href: s.href || "/products",
            icon: s.icon || "search",
            accent: s.accent ?? false
          }))
        : null,
      categories: toMenu(categories, counts),
      categoryTree: toTree(categories),
      brands: brands.map((brand) => ({ id: brand.id, name: brand.name, slug: brand.slug, logoStorageKey: brand.logoStorageKey ?? null }))
    };
  } catch (error) {
    logOnce(error);
    return FALLBACK;
  }
}
