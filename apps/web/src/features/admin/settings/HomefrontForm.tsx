"use client";

import { useTranslations } from "next-intl";
import { SelectField } from "@/components/ui/SelectField";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import { RefreshIcon } from "@/components/ui/icons";
import { Button } from "../kit/Button";
import { CheckField } from "./CheckField";
import { FieldGrid, FieldNote, SubSection } from "./FieldGrid";
import { ListEditor } from "./ListEditor";
import { SectionForm, useSectionSave } from "./SectionForm";
import {
  BANNER_THEMES,
  controlsForm,
  controlsValue,
  DEFAULT_HERO_SHORTCUTS,
  DEFAULT_HOME_BANNERS,
  emptyBanner,
  emptyShortcut,
  HOMEPAGE_SECTION_KEYS,
  SHORTCUT_ICONS,
  type HeroShortcutForm,
  type HomeBannerForm
} from "./controls-rules";
import { saveControls } from "./settings-api";
import type { SectionProps } from "./settings-rules";
import { useSectionDraft } from "./use-section-draft";

const PRESET_IMAGES = [
  { key: "gpuStudio", path: "/banners/rigx-gpu-studio.jpg" },
  { key: "cpuMobo", path: "/banners/rigx-cpu-mobo-studio.jpg" },
  { key: "gamingRig", path: "/hardware/build-gaming.jpg" },
  { key: "motherboard", path: "/hardware/motherboard.jpg" },
  { key: "keyboard", path: "/hardware/keyboard.jpg" },
  { key: "monitor", path: "/hardware/monitor.jpg" }
] as const;

const PRESET_LINKS = [
  { key: "products", href: "/products" },
  { key: "gpus", href: "/products?category=graphics-cards" },
  { key: "used", href: "/products?condition=Used" },
  { key: "builds", href: "/builds" },
  { key: "builder", href: "/builder" },
  { key: "services", href: "/services" }
] as const;

/**
 * ADM-Settings — Homefront Studio: lets the owner add, edit, reorder and toggle custom Home Promo Banners,
 * Hero Quick-Shortcut Tiles, and Homepage Section order without touching code.
 */
export function HomefrontForm({ view, onSaved, onStale }: SectionProps) {
  const t = useTranslations("admin.settings.homefront");
  const tControls = useTranslations("admin.settings.controls");
  const { submit, save } = useSectionSave(view.rowVersion, onSaved, onStale);

  const base = controlsForm(view.controls);
  const initial = {
    ...base,
    homepageSections: base.homepageSections.length > 0
      ? base.homepageSections
      : HOMEPAGE_SECTION_KEYS.map((key) => ({ key, visible: true })),
    homeBanners: base.homeBanners ?? DEFAULT_HOME_BANNERS.map((b) => ({ ...b })),
    heroShortcuts: base.heroShortcuts ?? DEFAULT_HERO_SHORTCUTS.map((s) => ({ ...s }))
  };

  const { form, set, dirty, reset } = useSectionDraft(initial);
  const banners = form.homeBanners ?? [];
  const shortcuts = form.heroShortcuts ?? [];

  function saveSection(rowVersion: number) {
    return saveControls(controlsValue(form), rowVersion);
  }

  return (
    <SectionForm
      title={t("title")}
      hint={t("hint")}
      dirty={dirty}
      onReset={reset}
      busy={submit.busy}
      error={submit.errors.general}
      dialog={submit.dialog}
      onSubmit={() => void save(saveSection)}
    >
      <SubSection title={t("banners.title")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <FieldNote>{t("banners.hint")}</FieldNote>
          <Button
            size="sm"
            variant="ghost"
            icon={RefreshIcon}
            onClick={() => set({ homeBanners: DEFAULT_HOME_BANNERS.map((b) => ({ ...b })) })}
          >
            {t("restoreDefaults")}
          </Button>
        </div>

        <ListEditor<HomeBannerForm>
          label={t("banners.title")}
          items={banners}
          max={8}
          create={emptyBanner}
          addLabel={t("banners.add")}
          onChange={(homeBanners) => set({ homeBanners })}
          renderItem={(banner, update) => (
            <div className="grid items-center gap-2.5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto]">
              <TextField
                label={t("banners.headlineAr")}
                name={`banner-title-${banner.id}`}
                value={banner.titleAr}
                placeholder={t("banners.headlinePlaceholder")}
                onChange={(titleAr) => update({ ...banner, titleAr })}
              />
              <TextField
                label={t("banners.href")}
                name={`banner-href-${banner.id}`}
                ltr
                value={banner.href}
                onChange={(href) => update({ ...banner, href })}
              />
              <div className="pt-4">
                <CheckField
                  label={t("visible")}
                  checked={banner.visible}
                  onChange={(visible) => update({ ...banner, visible })}
                />
              </div>
            </div>
          )}
          renderDetails={(banner, update) => (
            <div className="flex flex-col gap-3 pt-1">
              <FieldGrid>
                <TextField
                  label={t("banners.badgeAr")}
                  name={`banner-badge-${banner.id}`}
                  value={banner.badgeAr}
                  onChange={(badgeAr) => update({ ...banner, badgeAr })}
                />
                <TextField
                  label={t("banners.ctaAr")}
                  name={`banner-cta-${banner.id}`}
                  value={banner.ctaAr}
                  onChange={(ctaAr) => update({ ...banner, ctaAr })}
                />
                <SelectField
                  label={t("banners.theme")}
                  name={`banner-theme-${banner.id}`}
                  value={banner.theme}
                  onChange={(theme) => update({ ...banner, theme })}
                  options={BANNER_THEMES.map((th) => ({ value: th, label: t(`banners.themes.${th}`) }))}
                />
                <TextField
                  label={t("banners.imageUrl")}
                  name={`banner-img-${banner.id}`}
                  ltr
                  value={banner.imageUrl}
                  placeholder="/banners/rigx-gpu-studio.jpg"
                  onChange={(imageUrl) => update({ ...banner, imageUrl })}
                />
              </FieldGrid>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-bold text-ink-muted">{t("banners.quickImages")}:</span>
                {PRESET_IMAGES.map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => update({ ...banner, imageUrl: preset.path })}
                    className={`rounded-md border px-2.5 py-1 font-semibold transition-colors ${banner.imageUrl === preset.path ? "surface-strong border-transparent" : "border-line bg-surface hover:border-orange/50"}`}
                  >
                    {t(`banners.presets.${preset.key}`)}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-bold text-ink-muted">{t("quickLinks")}:</span>
                {PRESET_LINKS.map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => update({ ...banner, href: preset.href })}
                    className={`rounded-md border px-2.5 py-1 font-semibold transition-colors ${banner.href === preset.href ? "surface-strong border-transparent" : "border-line bg-surface hover:border-orange/50"}`}
                  >
                    {t(`links.${preset.key}`)}
                  </button>
                ))}
              </div>

              <TextAreaField
                label={t("banners.bodyAr")}
                name={`banner-body-${banner.id}`}
                rows={2}
                value={banner.bodyAr}
                onChange={(bodyAr) => update({ ...banner, bodyAr })}
              />

              <FieldGrid>
                <TextField
                  label={t("banners.headlineEn")}
                  name={`banner-title-en-${banner.id}`}
                  ltr
                  value={banner.titleEn}
                  onChange={(titleEn) => update({ ...banner, titleEn })}
                />
                <TextField
                  label={t("banners.ctaEn")}
                  name={`banner-cta-en-${banner.id}`}
                  ltr
                  value={banner.ctaEn}
                  onChange={(ctaEn) => update({ ...banner, ctaEn })}
                />
              </FieldGrid>
            </div>
          )}
        />
      </SubSection>

      <SubSection title={t("shortcuts.title")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <FieldNote>{t("shortcuts.hint")}</FieldNote>
          <Button
            size="sm"
            variant="ghost"
            icon={RefreshIcon}
            onClick={() => set({ heroShortcuts: DEFAULT_HERO_SHORTCUTS.map((s) => ({ ...s })) })}
          >
            {t("restoreDefaults")}
          </Button>
        </div>

        <ListEditor<HeroShortcutForm>
          label={t("shortcuts.title")}
          items={shortcuts}
          max={8}
          create={emptyShortcut}
          addLabel={t("shortcuts.add")}
          onChange={(heroShortcuts) => set({ heroShortcuts })}
          renderItem={(sc, update) => (
            <div className="grid items-center gap-2.5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.85fr)_216px_auto]">
              <TextField
                label={t("shortcuts.labelAr")}
                name={`sc-title-${sc.id}`}
                value={sc.titleAr}
                placeholder={t("shortcuts.labelPlaceholder")}
                onChange={(titleAr) => update({ ...sc, titleAr })}
              />
              <TextField
                label={t("banners.href")}
                name={`sc-href-${sc.id}`}
                ltr
                value={sc.href}
                onChange={(href) => update({ ...sc, href })}
              />
              <SelectField
                label={t("shortcuts.icon")}
                name={`sc-icon-${sc.id}`}
                value={sc.icon}
                onChange={(icon) => update({ ...sc, icon })}
                options={SHORTCUT_ICONS.map((ic) => ({ value: ic, label: t(`shortcuts.icons.${ic}`) }))}
              />
              <div className="pt-4">
                <CheckField
                  label={t("visible")}
                  checked={sc.visible}
                  onChange={(visible) => update({ ...sc, visible })}
                />
              </div>
            </div>
          )}
          renderDetails={(sc, update) => (
            <div className="flex flex-col gap-3 pt-1">
              <FieldGrid>
                <TextField
                  label={t("shortcuts.bodyAr")}
                  name={`sc-body-${sc.id}`}
                  value={sc.bodyAr}
                  onChange={(bodyAr) => update({ ...sc, bodyAr })}
                />
                <TextField
                  label={t("shortcuts.labelEn")}
                  name={`sc-title-en-${sc.id}`}
                  ltr
                  value={sc.titleEn}
                  onChange={(titleEn) => update({ ...sc, titleEn })}
                />
              </FieldGrid>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CheckField
                  label={t("shortcuts.accent")}
                  checked={sc.accent}
                  onChange={(accent) => update({ ...sc, accent })}
                />
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="font-bold text-ink-muted">{t("quickLinks")}:</span>
                  {PRESET_LINKS.map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => update({ ...sc, href: preset.href })}
                      className={`rounded-md border px-2.5 py-1 font-semibold transition-colors ${sc.href === preset.href ? "surface-strong border-transparent" : "border-line bg-surface hover:border-orange/50"}`}
                    >
                      {t(`links.${preset.key}`)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        />
      </SubSection>

      <SubSection title={tControls("homepageTitle")}>
        <FieldNote>{tControls("homepageHint")}</FieldNote>
        <ListEditor
          fixed
          label={tControls("homepageLabel")}
          items={form.homepageSections}
          onChange={(homepageSections) => set({ homepageSections })}
          renderItem={(section, update) => {
            const known = HOMEPAGE_SECTION_KEYS.find((key) => key === section.key);
            return (
              <CheckField
                label={known ? tControls(`homepage.${known}`) : section.key}
                checked={section.visible}
                onChange={(visible) => update({ ...section, visible })}
              />
            );
          }}
        />
      </SubSection>
    </SectionForm>
  );
}
