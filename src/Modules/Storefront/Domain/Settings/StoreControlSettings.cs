namespace HardwareStore.Modules.Storefront;

public static class HomepageSectionKey
{
    public static readonly IReadOnlyList<string> All =
        ["hero", "categories", "brands", "offers", "discovery", "guide", "latest", "closing"];
}

public static class HomeBannerTheme
{
    public static readonly IReadOnlyList<string> All = ["obsidian", "flame", "electric"];
}

public static class HeroShortcutIcon
{
    public static readonly IReadOnlyList<string> All =
        ["search", "builds", "builder", "recommend", "gpu", "cpu", "used", "services", "warranty", "whatsapp"];
}

public sealed record HomepageSection
{
    public string Key { get; init; } = string.Empty;
    public bool Visible { get; init; } = true;
}

public sealed record HomeBannerSetting
{
    public string Id { get; init; } = string.Empty;
    public bool Visible { get; init; } = true;
    public string? BadgeAr { get; init; }
    public string? BadgeEn { get; init; }
    public string TitleAr { get; init; } = string.Empty;
    public string? TitleEn { get; init; }
    public string? BodyAr { get; init; }
    public string? BodyEn { get; init; }
    public string CtaAr { get; init; } = string.Empty;
    public string? CtaEn { get; init; }
    public string Href { get; init; } = "/products";
    public string? ImageUrl { get; init; }
    public string Theme { get; init; } = "obsidian";
}

public sealed record HeroShortcutSetting
{
    public string Id { get; init; } = string.Empty;
    public bool Visible { get; init; } = true;
    public string TitleAr { get; init; } = string.Empty;
    public string? TitleEn { get; init; }
    public string? BodyAr { get; init; }
    public string? BodyEn { get; init; }
    public string Href { get; init; } = "/products";
    public string Icon { get; init; } = "search";
    public bool Accent { get; init; }
}

/// <summary>Switches that change what the storefront shows, plus the homepage section order, custom banners and hero shortcuts.</summary>
public sealed record StoreControlSettings : IStoreSettingsSection<StoreControlSettings>
{
    public static string Key => "controls";
    public static StoreControlSettings Read(StoreSettings settings) => settings.Controls;
    public static void Write(StoreSettings settings, StoreControlSettings value) => settings.Controls = value;

    public bool MaintenanceMode { get; init; }
    public string? AnnouncementText { get; init; }
    public bool ShowSoldOut { get; init; } = true;
    public bool ShowOfferCountdown { get; init; } = true;
    public bool GuestCheckoutEnabled { get; init; }
    public decimal MinimumOrderAmount { get; init; }
    public IReadOnlyList<HomepageSection> HomepageSections { get; init; } =
        HomepageSectionKey.All.Select(key => new HomepageSection { Key = key }).ToArray();
    public IReadOnlyList<HomeBannerSetting>? HomeBanners { get; init; }
    public IReadOnlyList<HeroShortcutSetting>? HeroShortcuts { get; init; }

    public StoreControlSettings Normalize()
    {
        var sections = (HomepageSections ?? []).ToArray();
        var keys = sections.Select(section => section.Key).ToArray();
        if (keys.Length != HomepageSectionKey.All.Count ||
            !keys.Order(StringComparer.Ordinal).SequenceEqual(HomepageSectionKey.All.Order(StringComparer.Ordinal)))
            throw new StorefrontException(400,
                $"Homepage sections must list each of these once: {string.Join(", ", HomepageSectionKey.All)}.");

        HomeBannerSetting[]? banners = null;
        if (HomeBanners is not null)
        {
            if (HomeBanners.Count > 12)
                throw new StorefrontException(400, "Home banners cannot exceed 12 items.");
            banners = HomeBanners
                .Where(item => !string.IsNullOrWhiteSpace(item.TitleAr))
                .Select((item, index) => new HomeBannerSetting
                {
                    Id = ContentText.Optional(item.Id, 64, "Banner id") ?? $"banner-{index + 1}",
                    Visible = item.Visible,
                    BadgeAr = ContentText.Optional(item.BadgeAr, 60, "Banner badge"),
                    BadgeEn = ContentText.Optional(item.BadgeEn, 60, "Banner English badge"),
                    TitleAr = ContentText.Required(item.TitleAr, 140, "Banner title"),
                    TitleEn = ContentText.Optional(item.TitleEn, 140, "Banner English title"),
                    BodyAr = ContentText.Optional(item.BodyAr, 300, "Banner text"),
                    BodyEn = ContentText.Optional(item.BodyEn, 300, "Banner English text"),
                    CtaAr = ContentText.Optional(item.CtaAr, 60, "Banner button") ?? "تصفح الآن",
                    CtaEn = ContentText.Optional(item.CtaEn, 60, "Banner English button"),
                    Href = SafeHref(item.Href, "Banner link"),
                    ImageUrl = SafeImageUrl(item.ImageUrl),
                    Theme = HomeBannerTheme.All.Contains(item.Theme, StringComparer.Ordinal) ? item.Theme : "obsidian"
                })
                .ToArray();
        }

        HeroShortcutSetting[]? shortcuts = null;
        if (HeroShortcuts is not null)
        {
            if (HeroShortcuts.Count > 8)
                throw new StorefrontException(400, "Hero shortcuts cannot exceed 8 items.");
            shortcuts = HeroShortcuts
                .Where(item => !string.IsNullOrWhiteSpace(item.TitleAr))
                .Select((item, index) => new HeroShortcutSetting
                {
                    Id = ContentText.Optional(item.Id, 64, "Shortcut id") ?? $"shortcut-{index + 1}",
                    Visible = item.Visible,
                    TitleAr = ContentText.Required(item.TitleAr, 80, "Shortcut title"),
                    TitleEn = ContentText.Optional(item.TitleEn, 80, "Shortcut English title"),
                    BodyAr = ContentText.Optional(item.BodyAr, 140, "Shortcut description"),
                    BodyEn = ContentText.Optional(item.BodyEn, 140, "Shortcut English description"),
                    Href = SafeHref(item.Href, "Shortcut link"),
                    Icon = HeroShortcutIcon.All.Contains(item.Icon, StringComparer.Ordinal) ? item.Icon : "search",
                    Accent = item.Accent
                })
                .ToArray();
        }

        return this with
        {
            AnnouncementText = ContentText.Optional(AnnouncementText, 200, "Announcement"),
            MinimumOrderAmount = SettingsValues.Money(MinimumOrderAmount, "Minimum order amount"),
            HomepageSections = sections,
            HomeBanners = banners,
            HeroShortcuts = shortcuts
        };
    }

    private static string SafeHref(string? raw, string label)
    {
        var text = ContentText.Optional(raw, 300, label);
        if (text is null) return "/products";
        if (text.StartsWith('/') && !text.StartsWith("//", StringComparison.Ordinal)) return text;
        if (text.StartsWith('#')) return text;
        if (Uri.TryCreate(text, UriKind.Absolute, out var uri) &&
            (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp))
            return text;
        throw new StorefrontException(400, $"{label} must start with '/' or 'https://'.");
    }

    private static string? SafeImageUrl(string? raw)
    {
        var text = ContentText.Optional(raw, 500, "Banner image");
        if (text is null) return null;
        if (text.StartsWith('/') && !text.StartsWith("//", StringComparison.Ordinal)) return text;
        if (Uri.TryCreate(text, UriKind.Absolute, out var uri) &&
            (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp))
            return text;
        throw new StorefrontException(400, "Banner image must be a local '/...' path or 'https://' URL.");
    }
}
