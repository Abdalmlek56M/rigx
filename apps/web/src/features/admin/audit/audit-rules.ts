/** Audit screen: side/view/outcome mappers, Cairo days, the day/kind grouping, the before/after diff and the device name. Pure, so it is tested. */
import type { FilterValues } from "../kit/url-filters";
import { addDays } from "../dashboard/dashboard-rules.ts";
import { cairoDayEndUtc, cairoDayStartUtc } from "../offers/offer-rules.ts";

/** Whose work the screen shows: the store team's (owner and staff) or the store's own (customers, guests and background jobs). */
export const AUDIT_SIDES = ["team", "store"] as const;
export type AuditSide = (typeof AUDIT_SIDES)[number];

export function auditSide(value: string | undefined): AuditSide {
  return AUDIT_SIDES.find((side) => side === value) ?? "team";
}

export const AUDIT_VIEWS = ["changes", "security"] as const;
export type AuditView = (typeof AUDIT_VIEWS)[number];

export function auditView(value: string | undefined): AuditView {
  return AUDIT_VIEWS.find((view) => view === value) ?? "changes";
}

export const AUDIT_OUTCOMES = ["Succeeded", "Failed", "Rejected", "Recorded"] as const;
export type AuditOutcomeKey = (typeof AUDIT_OUTCOMES)[number] | "Other";

export function auditOutcomeKey(outcome: string): AuditOutcomeKey {
  return AUDIT_OUTCOMES.find((known) => known === outcome) ?? "Other";
}

/** Every filter the screen keeps in the URL; the change log reads month → day → entry, the events view takes dates and a page. */
export const AUDIT_FILTERS = {
  side: "team",
  view: "changes",
  module: "",
  entity: "",
  action: "",
  day: "",
  from: "",
  to: "",
  page: "1",
  entry: "",
  eventType: "",
  outcome: "",
  search: ""
};

export type AuditValues = FilterValues<typeof AUDIT_FILTERS>;
export type AuditSet = (changes: Partial<AuditValues>) => void;

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The events endpoint takes UTC instants: the Cairo start of `from` and the Cairo end of `to` (null for an empty or invalid date). */
export function auditRangeUtc(from: string, to: string): { fromUtc: string | null; toUtc: string | null } {
  return {
    fromUtc: DATE.test(from) ? cairoDayStartUtc(from) : null,
    toUtc: DATE.test(to) ? cairoDayEndUtc(to) : null
  };
}

/** First characters of an id, for a compact table cell (the detail shows the whole id). */
export function shortId(value: string | null): string {
  return value ? value.slice(0, 8) : "";
}

/** A stored value's label from a message group, or the value itself when the group does not know it. */
export function labelOf(names: Readonly<Record<string, string>>, value: string): string {
  return (Object.hasOwn(names, value) ? names[value] : undefined) ?? value;
}

const SECURITY_EVENT_GROUPS: Readonly<Record<string, Readonly<Record<string, { ar: string; en: string }>>>> = {
  Identity: {
    // Sign-in & Email delivery
    "Login.Succeeded": { ar: "تسجيل دخول ناجح", en: "Successful sign-in" },
    "Login.Failed": { ar: "محاولة دخول غير ناجحة أو مرفوضة", en: "Failed or rejected sign-in attempt" },
    "EmailDelivery.Sent": { ar: "إرسال بريد كود التحقق", en: "Verification email sent" },
    "EmailDelivery.Failed": { ar: "فشل إرسال بريد التحقق", en: "Verification email delivery failed" },
    "EmailCode.Request.RateLimited": { ar: "تجاوز حد طلبات كود الدخول", en: "Sign-in code requests rate-limited" },
    "EmailCode.Verify.RateLimited": { ar: "تجاوز حد محاولات إدخال الكود", en: "Code verification attempts rate-limited" },
    RateLimited: { ar: "تجاوز الحد الأمني للطلبات", en: "Security rate limit exceeded" },
    // Email changes & external logins
    "EmailChange.Requested": { ar: "طلب تغيير البريد الإلكتروني", en: "Email change requested" },
    "EmailChange.Completed": { ar: "تغيير البريد الإلكتروني بنجاح", en: "Email address changed" },
    "EmailChange.RateLimited": { ar: "تجاوز حد طلبات تغيير البريد", en: "Email change requests rate-limited" },
    "EmailChange.Confirm.RateLimited": { ar: "تجاوز حد تأكيد تغيير البريد", en: "Email change confirmations rate-limited" },
    "Google.Linked": { ar: "ربط حساب Google", en: "Google account linked" },
    "Google.Unlinked": { ar: "إلغاء ربط حساب Google", en: "Google account unlinked" },
    // Sessions
    "Session.LoggedOut": { ar: "تسجيل خروج من الجلسة الحالية", en: "Signed out of current session" },
    "Session.LoggedOutAll": { ar: "تسجيل خروج من جميع الأجهزة", en: "Signed out of all devices" },
    "Session.Revoked": { ar: "إنهاء جلسة جهاز", en: "Device session revoked" },
    "Session.RevokedOthers": { ar: "إنهاء جميع الجلسات الأخرى", en: "Other device sessions revoked" },
    // Account & addresses
    ProfileUpdated: { ar: "تحديث بيانات الملف الشخصي", en: "Profile details updated" },
    AddressCreated: { ar: "إضافة عنوان عميل", en: "Customer address added" },
    AddressUpdated: { ar: "تعديل عنوان عميل", en: "Customer address updated" },
    AddressDeleted: { ar: "حذف عنوان عميل", en: "Customer address deleted" },
    // Staff, roles & governance
    UserInvited: { ar: "دعوة أو إنشاء حساب موظف", en: "Staff account invited" },
    UserUpdated: { ar: "تحديث بيانات حساب موظف", en: "Staff account updated" },
    UserDeactivated: { ar: "تعطيل حساب موظف", en: "Staff account deactivated" },
    UserRolesChanged: { ar: "تعديل أدوار وصلاحيات مستخدم", en: "User roles updated" },
    UserNoteChanged: { ar: "تحديث ملاحظة إدارية على موظف", en: "Staff note updated" },
    UserSignedOutAll: { ar: "إنهاء جميع جلسات موظف إداريًا", en: "Staff sessions force-revoked" },
    RoleCreated: { ar: "إنشاء دور صلاحيات جديد", en: "Permission role created" },
    RolePermissionsChanged: { ar: "تعديل صلاحيات دور وظيفي", en: "Role permissions updated" },
    AccountSuspended: { ar: "إيقاف حساب مؤقتًا", en: "Account suspended" },
    AccountBanned: { ar: "حظر حساب نهائيًا", en: "Account banned" },
    AccountReinstated: { ar: "إلغاء تقييد وتفعيل الحساب", en: "Account reinstated" },
    AdministrationRejected: { ar: "رفض إجراء إداري غير مصرح به", en: "Unauthorized admin action rejected" },
    // Legacy Identity aliases
    EmailCodeRequested: { ar: "طلب كود دخول عبر البريد الإلكتروني", en: "Email sign-in code requested" },
    EmailCodeVerified: { ar: "تأكيد كود الدخول بنجاح", en: "Email sign-in code verified" },
    EmailCodeFailed: { ar: "محاولة إدخال كود دخول غير صحيح", en: "Invalid sign-in code attempt" },
    SessionCreated: { ar: "بدء جلسة دخول جديدة", en: "New session started" },
    SessionRevoked: { ar: "إنهاء جلسة دخول", en: "Session revoked" },
    SignedOut: { ar: "تسجيل خروج من الحساب", en: "Signed out" },
    GoogleSignedIn: { ar: "تسجيل دخول بحساب Google", en: "Signed in with Google" },
    GoogleLinked: { ar: "ربط حساب Google", en: "Google account linked" },
    GoogleUnlinked: { ar: "إلغاء ربط حساب Google", en: "Google account unlinked" },
    StepUpRequested: { ar: "طلب كود تأكيد أمني إضافي", en: "Step-up security code requested" },
    StepUpVerified: { ar: "تأكيد الكود الأمني الإضافي", en: "Step-up security code verified" },
    EmailChangeRequested: { ar: "طلب تغيير البريد الإلكتروني", en: "Email change requested" },
    EmailChanged: { ar: "تغيير البريد الإلكتروني", en: "Email address changed" },
    AccountRestricted: { ar: "تقييد صلاحية حساب", en: "Account restricted" },
    RoleUpdated: { ar: "تحديث صلاحيات ودور مستخدم", en: "User role updated" }
  },
  Customer: {
    ViewedAs: { ar: "معاينة حساب بصلاحية عميل", en: "Customer view opened" },
    NoteChanged: { ar: "تعديل ملاحظة على ملف عميل", en: "Customer note updated" },
    LoginCodeSent: { ar: "إرسال كود دخول لعميل من الإدارة", en: "Customer login code sent by admin" },
    Merged: { ar: "دمج ملفي عميل في حساب واحد", en: "Customer profiles merged" }
  },
  Inventory: {
    WarehouseCreated: { ar: "إنشاء مخزن جديد", en: "Warehouse created" },
    WarehouseUpdated: { ar: "تعديل بيانات مخزن", en: "Warehouse updated" },
    WarehouseDeactivated: { ar: "تعطيل مخزن", en: "Warehouse deactivated" }
  },
  Storefront: {
    SettingsUpdated: { ar: "تحديث إعدادات المتجر", en: "Storefront settings updated" },
    LogoUpdated: { ar: "تحديث شعار المتجر", en: "Store logo updated" },
    LogoRemoved: { ar: "إزالة شعار المتجر", en: "Store logo removed" }
  },
  Trash: {
    Deleted: { ar: "نقل سجل إلى سلة المهملات", en: "Record moved to trash" },
    Restored: { ar: "استعادة سجل من سلة المهملات", en: "Record restored from trash" },
    Purged: { ar: "حذف نهائي لسجل من السلة", en: "Record purged permanently" }
  },
  System: {
    BackupCreated: { ar: "إنشاء نسخة احتياطية للنظام", en: "System backup created" },
    BackupVerified: { ar: "التحقق من سلامة النسخة الاحتياطية", en: "System backup verified" },
    BackupDownloaded: { ar: "تنزيل نسخة احتياطية للنظام", en: "System backup downloaded" },
    Exported: { ar: "تصدير ملف بيانات من النظام", en: "System data export generated" },
    DataReset: { ar: "تنفيذ إعادة تهيئة بيانات النظام", en: "System data reset executed" }
  },
  Owner: {
    Bootstrapped: { ar: "تأسيس حساب المالك الأساسي", en: "Owner account bootstrapped" },
    BootstrapFailed: { ar: "فشل تأسيس حساب المالك", en: "Owner bootstrap failed" }
  }
};

/**
 * The kinds of security event the events view filters by, each with the part of the event code it matches (the API matches any code
 * that contains it): "Email" catches code requests, deliveries and email changes; "Role" catches role edits and a user's roles.
 */
export const EVENT_KINDS = [
  { key: "signIn", match: "Login" },
  { key: "sessions", match: "Session" },
  { key: "email", match: "Email" },
  { key: "google", match: "Google" },
  { key: "roles", match: "Role" },
  { key: "restrictions", match: "Account" },
  { key: "addresses", match: "Address" },
  { key: "customers", match: "Customer." },
  { key: "store", match: "Storefront." },
  { key: "system", match: "System." },
  { key: "trash", match: "Trash." }
] as const;
export type EventKind = (typeof EVENT_KINDS)[number]["key"];

/** Humanizes dotted/PascalCase security audit event codes into natural Arabic or English labels. */
export function humanizeSecurityEvent(code: string, locale: string): string {
  const dot = code.indexOf(".");
  if (dot > 0) {
    const area = code.slice(0, dot);
    const name = code.slice(dot + 1);
    const group = Object.hasOwn(SECURITY_EVENT_GROUPS, area) ? SECURITY_EVENT_GROUPS[area] : undefined;
    if (group && Object.hasOwn(group, name)) {
      const entry = group[name]!;
      return locale === "en" ? entry.en : entry.ar;
    }
  }
  return code
    .replace(/\./g, " · ")
    .replace(/([a-z])([A-Z])/g, "$1 $2");
}

/** The kinds of work the list groups a day's entries by, in the order they show. */
export const AUDIT_GROUPS = ["sales", "stock", "money", "partners", "catalog", "content", "customers", "accounts", "settings", "other"] as const;
export type AuditGroup = (typeof AUDIT_GROUPS)[number];

const GROUP_OF_ENTITY: Readonly<Record<string, AuditGroup>> = {
  invoices: "sales", store_orders: "sales", order_items: "sales", order_item_components: "sales", order_payments: "sales",
  order_returns: "sales", warranties: "sales", warranty_extensions: "sales", offers: "sales", offer_items: "sales", coupons: "sales",
  stock_items: "stock", inventory_units: "stock", assemblies: "stock", assembly_units: "stock", warehouses: "stock",
  stock_imports: "stock", stock_item_old_slugs: "stock", purchases: "stock", purchase_lines: "stock", purchase_receipts: "stock", sellers: "stock",
  money_accounts: "money", money_movements: "money", retail_expenses: "money", recurring_expenses: "money", expense_types: "money",
  products: "catalog", product_images: "catalog", product_specifications: "catalog", product_reviews: "catalog", categories: "catalog", brands: "catalog", brand_categories: "catalog",
  content_articles: "content", content_faqs: "content", content_policies: "content", content_media_assets: "content", store_reviews: "content",
  persons: "customers", customer_addresses: "customers", customer_requests: "customers", blacklist_entries: "customers",
  user_accounts: "accounts", user_roles: "accounts", roles: "accounts", role_permissions: "accounts", account_restrictions: "accounts", external_logins: "accounts",
  store_settings: "settings"
};

/** The kind of work a table's changes belong to; every partner table is "partners", an unknown table "other". */
export function auditGroup(entity: string): AuditGroup {
  if (entity.startsWith("partner")) return "partners";
  return (Object.hasOwn(GROUP_OF_ENTITY, entity) ? GROUP_OF_ENTITY[entity] : undefined) ?? "other";
}

export interface AuditKindGroup<T> {
  group: AuditGroup;
  entries: T[];
}

/** A day's entries (newest first) by kind of work in {@link AUDIT_GROUPS} order; entries keep their order. */
export function groupByKind<T extends { entity: string }>(entries: readonly T[]): AuditKindGroup<T>[] {
  const groups = new Map<AuditGroup, T[]>();
  for (const entry of entries) {
    const group = auditGroup(entry.entity);
    groups.set(group, [...(groups.get(group) ?? []), entry]);
  }
  return AUDIT_GROUPS.filter((group) => groups.has(group)).map((group) => ({ group, entries: groups.get(group)! }));
}

export type DayWhen = "today" | "yesterday" | "earlier";

/** Whether a Cairo date (`YYYY-MM-DD`) is today, yesterday or older. */
export function dayWhen(date: string, today: string): DayWhen {
  return date === today ? "today" : date === addDays(today, -1) ? "yesterday" : "earlier";
}

/** `2026-11` of the Cairo date `2026-11-22`. */
export const monthOfDate = (date: string): string => date.slice(0, 7);

/** The month that starts open: the one holding the day a link points to, else the newest ("" for an empty log). */
export function defaultOpenMonth(months: readonly { month: string }[], day: string): string {
  return months.find((entry) => entry.month === monthOfDate(day))?.month ?? months[0]?.month ?? "";
}

/** The first people of a day card and how many more there are (names are already in the reader's language). */
export function actorsLine(names: readonly string[], limit = 2): { shown: string[]; more: number } {
  return { shown: names.slice(0, limit), more: Math.max(0, names.length - limit) };
}

/** The browser and system a stored user agent names ("Chrome", "Windows"); null parts when it names none. */
export function deviceOf(userAgent: string | null): { browser: string | null; os: string | null } | null {
  if (!userAgent) return null;
  const browser = BROWSERS.find(([pattern]) => pattern.test(userAgent))?.[1] ?? null;
  const os = SYSTEMS.find(([pattern]) => pattern.test(userAgent))?.[1] ?? null;
  return browser || os ? { browser, os } : null;
}

// Order matters: Edge, Opera and Samsung also say "Chrome", and Chrome also says "Safari".
const BROWSERS: readonly [RegExp, string][] = [
  [/Edg(e|A|iOS)?\//, "Edge"], [/OPR\/|Opera/, "Opera"], [/SamsungBrowser\//, "Samsung Internet"],
  [/Firefox\/|FxiOS\//, "Firefox"], [/Chrome\/|CriOS\//, "Chrome"], [/Version\/[\d.]+.*Safari\//, "Safari"]
];
const SYSTEMS: readonly [RegExp, string][] = [
  [/Windows/, "Windows"], [/iPhone/, "iPhone"], [/iPad/, "iPad"], [/Android/, "Android"], [/CrOS/, "ChromeOS"],
  [/Mac OS X|Macintosh/, "Mac"], [/Linux/, "Linux"]
];

/** A stored value as the detail shows it: ids of linked records and masked secrets are never shown as they are. */
export type AuditValue =
  | { kind: "empty" | "yes" | "no" | "masked" }
  | { kind: "linked"; ids: string[] }
  | { kind: "text" | "data"; text: string }
  | { kind: "time"; iso: string };

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
const MASKED = "***";

export function auditValue(value: unknown): AuditValue {
  if (value === null || value === undefined || value === "") return { kind: "empty" };
  if (typeof value === "boolean") return { kind: value ? "yes" : "no" };
  if (typeof value === "number" || typeof value === "bigint") return { kind: "text", text: String(value) };
  if (typeof value === "string") {
    if (value === MASKED) return { kind: "masked" };
    if (GUID.test(value)) return { kind: "linked", ids: [value] };
    return INSTANT.test(value) ? { kind: "time", iso: value } : { kind: "text", text: value };
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return { kind: "empty" };
    if (value.every((item): item is string => typeof item === "string" && GUID.test(item))) return { kind: "linked", ids: value };
    if (value.every((item) => typeof item === "string" || typeof item === "number")) return { kind: "text", text: value.join("، ") };
  }
  return { kind: "data", text: JSON.stringify(value, null, 2) ?? "" };
}

export type DiffStatus = "changed" | "added" | "removed";
const DIFF_ORDER: readonly DiffStatus[] = ["changed", "added", "removed"];

export interface DiffRow {
  field: string;
  status: DiffStatus;
  before: AuditValue;
  after: AuditValue;
}

/** Fields the database keeps for itself (stamps, row versions, derived search keys, token hashes): the log keeps them, the screen does not list them. */
const TECHNICAL_FIELDS: ReadonlySet<string> = new Set([
  "CreatedAtUtc", "UpdatedAtUtc", "RowVersion", "ModelKey", "AddressKey", "NormalizedEmail", "NormalizedUsername",
  "AuthorizationVersion", "RbacRevision", "PhotoTokenHash", "TokenHash"
]);

/** Each field that holds something (and is not a technical one): added (no value before), removed (none after) or changed; changed rows first. */
export function diffRows(changes: readonly { field: string; before?: unknown; after?: unknown }[]): DiffRow[] {
  const rows = changes.flatMap((change): DiffRow[] => {
    if (TECHNICAL_FIELDS.has(change.field)) return [];
    const before = auditValue(change.before);
    const after = auditValue(change.after);
    if (before.kind === "empty" && after.kind === "empty") return [];
    const status = before.kind === "empty" ? "added" : after.kind === "empty" ? "removed" : "changed";
    return [{ field: change.field, status, before, after }];
  });
  return DIFF_ORDER.flatMap((status) => rows.filter((row) => row.status === status));
}

/** Fields that name a record, best first. */
const TITLE_FIELDS = [
  "Name", "FullName", "TitleAr", "Title", "BuildName", "ModelName", "Label", "Number", "ItemCode", "BuildCode", "PurchaseCode",
  "PersonCode", "Code", "Sku", "CustomerName", "SellerName", "RecipientName", "Email", "Username", "PermissionCode", "QuestionAr"
];

/** A readable name for the changed record from its own fields (after, else before); null when the change names none. */
export function entryTitle(changes: readonly { field: string; before?: unknown; after?: unknown }[]): string | null {
  for (const field of TITLE_FIELDS) {
    const change = changes.find((item) => item.field === field);
    for (const value of change ? [change.after, change.before] : []) {
      const shown = auditValue(value);
      if (shown.kind === "text") return shown.text;
    }
  }
  return null;
}
