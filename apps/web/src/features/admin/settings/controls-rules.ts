/** Store controls: the page switches, announcement, homepage section order, custom banners and hero shortcuts. */
import type { Schemas } from "@rigx/api-client";

export type StoreControlSettings = Schemas["StoreControlSettings"];

/** The keys the server accepts, in the board's order; each must appear exactly once. */
export const HOMEPAGE_SECTION_KEYS = ["hero", "categories", "brands", "offers", "discovery", "guide", "latest", "closing"] as const;
export const BANNER_THEMES = ["obsidian", "flame", "electric"] as const;
export const SHORTCUT_ICONS = ["search", "builds", "builder", "recommend", "gpu", "cpu", "used", "services", "warranty", "whatsapp"] as const;

export interface HomepageSectionForm {
  key: string;
  visible: boolean;
}

export interface HomeBannerForm {
  id: string;
  visible: boolean;
  badgeAr: string;
  badgeEn: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  ctaAr: string;
  ctaEn: string;
  href: string;
  imageUrl: string;
  theme: string;
}

export interface HeroShortcutForm {
  id: string;
  visible: boolean;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  href: string;
  icon: string;
  accent: boolean;
}

export interface ControlsForm {
  maintenanceMode: boolean;
  announcementText: string;
  showSoldOut: boolean;
  showOfferCountdown: boolean;
  guestCheckoutEnabled: boolean;
  minimumOrderAmount: string;
  homepageSections: HomepageSectionForm[];
  homeBanners?: HomeBannerForm[] | null;
  heroShortcuts?: HeroShortcutForm[] | null;
}

export const DEFAULT_HOME_BANNERS: HomeBannerForm[] = [
  {
    id: "banner-gpu",
    visible: true,
    badgeAr: "كروت الشاشة",
    badgeEn: "Graphics Cards",
    titleAr: "أداء رسومي بلا تنازلات",
    titleEn: "Uncompromising GPU Performance",
    bodyAr: "كروت RTX وRadeon جديدة ومستعملة، مفحوصة بالكامل وبضمان RIGX.",
    bodyEn: "Stress-tested new and used GeForce RTX & Radeon cards backed by clear RIGX warranty.",
    ctaAr: "تسوّق كروت الشاشة",
    ctaEn: "Shop graphics cards",
    href: "/products?category=graphics-cards",
    imageUrl: "/banners/rigx-gpu-studio.jpg",
    theme: "obsidian"
  },
  {
    id: "banner-rig",
    visible: true,
    badgeAr: "ترقية وتجميع",
    badgeEn: "Upgrade & Build",
    titleAr: "معالج ولوحة ورامات متوافقة من أول مرة",
    titleEn: "CPU, board and RAM that fit first time",
    bodyAr: "اختر المعالج واللوحة والرامات، ونتحقق من التوافق، والسعر أوفر داخل التجميعة.",
    bodyEn: "Pair your processor, board, and memory with verified compatibility and bundle savings.",
    ctaAr: "افتح RIGX Builder",
    ctaEn: "Open RIGX Builder",
    href: "/builder",
    imageUrl: "/banners/rigx-cpu-mobo-studio.jpg",
    theme: "obsidian"
  }
];

export const DEFAULT_HERO_SHORTCUTS: HeroShortcutForm[] = [
  {
    id: "sc-part",
    visible: true,
    titleAr: "تسوّق القطع",
    titleEn: "Shop parts",
    bodyAr: "ابحث بالموديل أو تصفّح الأقسام",
    bodyEn: "Search by model or browse the categories",
    href: "/products",
    icon: "search",
    accent: false
  },
  {
    id: "sc-build",
    visible: true,
    titleAr: "تجميعات RIGX",
    titleEn: "RIGX builds",
    bodyAr: "أجهزة جاهزة حسب الاستخدام والميزانية",
    bodyEn: "Ready PCs by use and budget",
    href: "/builds",
    icon: "builds",
    accent: false
  },
  {
    id: "sc-builder",
    visible: true,
    titleAr: "RIGX Builder",
    titleEn: "RIGX Builder",
    bodyAr: "اختر كل قطعة، والتوافق يُفحص فورًا",
    bodyEn: "Pick every part, compatibility checked live",
    href: "/builder",
    icon: "builder",
    accent: true
  },
  {
    id: "sc-unsure",
    visible: true,
    titleAr: "رشّح لي جهازًا",
    titleEn: "Recommend me a PC",
    bodyAr: "أخبرنا باستخدامك وميزانيتك",
    bodyEn: "Tell us your use and budget",
    href: "/#recommend",
    icon: "recommend",
    accent: false
  }
];

export const emptyBanner = (): HomeBannerForm => ({
  id: `banner-${Date.now()}`,
  visible: true,
  badgeAr: "عرض خاص",
  badgeEn: "Featured",
  titleAr: "",
  titleEn: "",
  bodyAr: "",
  bodyEn: "",
  ctaAr: "تصفح الآن",
  ctaEn: "Explore now",
  href: "/products",
  imageUrl: "/banners/rigx-gpu-studio.jpg",
  theme: "obsidian"
});

export const emptyShortcut = (): HeroShortcutForm => ({
  id: `shortcut-${Date.now()}`,
  visible: true,
  titleAr: "",
  titleEn: "",
  bodyAr: "",
  bodyEn: "",
  href: "/products",
  icon: "search",
  accent: false
});

export const controlsForm = (value: StoreControlSettings): ControlsForm => ({
  maintenanceMode: value.maintenanceMode ?? false,
  announcementText: value.announcementText ?? "",
  showSoldOut: value.showSoldOut ?? true,
  showOfferCountdown: value.showOfferCountdown ?? true,
  guestCheckoutEnabled: value.guestCheckoutEnabled ?? false,
  minimumOrderAmount: String(value.minimumOrderAmount ?? 0),
  homepageSections: (value.homepageSections ?? []).map((section) => ({ key: section.key ?? "", visible: section.visible ?? true })),
  ...(value.homeBanners !== undefined
    ? {
        homeBanners: value.homeBanners
          ? value.homeBanners.map((b, idx) => ({
              id: b.id ?? `banner-${idx + 1}`,
              visible: b.visible ?? true,
              badgeAr: b.badgeAr ?? "",
              badgeEn: b.badgeEn ?? "",
              titleAr: b.titleAr ?? "",
              titleEn: b.titleEn ?? "",
              bodyAr: b.bodyAr ?? "",
              bodyEn: b.bodyEn ?? "",
              ctaAr: b.ctaAr ?? "",
              ctaEn: b.ctaEn ?? "",
              href: b.href ?? "/products",
              imageUrl: b.imageUrl ?? "",
              theme: b.theme ?? "obsidian"
            }))
          : null
      }
    : {}),
  ...(value.heroShortcuts !== undefined
    ? {
        heroShortcuts: value.heroShortcuts
          ? value.heroShortcuts.map((s, idx) => ({
              id: s.id ?? `shortcut-${idx + 1}`,
              visible: s.visible ?? true,
              titleAr: s.titleAr ?? "",
              titleEn: s.titleEn ?? "",
              bodyAr: s.bodyAr ?? "",
              bodyEn: s.bodyEn ?? "",
              href: s.href ?? "/products",
              icon: s.icon ?? "search",
              accent: s.accent ?? false
            }))
          : null
      }
    : {})
});

export const controlsValue = (form: ControlsForm): StoreControlSettings => ({
  maintenanceMode: form.maintenanceMode,
  announcementText: form.announcementText.trim() || null,
  showSoldOut: form.showSoldOut,
  showOfferCountdown: form.showOfferCountdown,
  guestCheckoutEnabled: form.guestCheckoutEnabled,
  minimumOrderAmount: form.minimumOrderAmount.trim() === "" ? 0 : Number(form.minimumOrderAmount),
  homepageSections: form.homepageSections.map((section) => ({ key: section.key, visible: section.visible })),
  ...(form.homeBanners !== undefined
    ? {
        homeBanners: form.homeBanners
          ? form.homeBanners
              .filter((b) => b.titleAr.trim() !== "")
              .map((b) => ({
                id: b.id,
                visible: b.visible,
                badgeAr: b.badgeAr.trim() || null,
                badgeEn: b.badgeEn.trim() || null,
                titleAr: b.titleAr.trim(),
                titleEn: b.titleEn.trim() || null,
                bodyAr: b.bodyAr.trim() || null,
                bodyEn: b.bodyEn.trim() || null,
                ctaAr: b.ctaAr.trim() || "تصفح الآن",
                ctaEn: b.ctaEn.trim() || null,
                href: b.href.trim() || "/products",
                imageUrl: b.imageUrl.trim() || null,
                theme: b.theme
              }))
          : null
      }
    : {}),
  ...(form.heroShortcuts !== undefined
    ? {
        heroShortcuts: form.heroShortcuts
          ? form.heroShortcuts
              .filter((s) => s.titleAr.trim() !== "")
              .map((s) => ({
                id: s.id,
                visible: s.visible,
                titleAr: s.titleAr.trim(),
                titleEn: s.titleEn.trim() || null,
                bodyAr: s.bodyAr.trim() || null,
                bodyEn: s.bodyEn.trim() || null,
                href: s.href.trim() || "/products",
                icon: s.icon,
                accent: s.accent
              }))
          : null
      }
    : {})
});
