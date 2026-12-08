"use client";

import { useTranslations } from "next-intl";
import { useSession } from "@/features/auth/use-session";
import { Card } from "@/components/ui/Card";
import { KeyIcon, ShieldIcon, UserIcon } from "@/components/ui/icons";
import { AvatarEditor } from "./AvatarEditor";
import { EmailChange } from "./EmailChange";
import { LoginMethods } from "./LoginMethods";
import { NewDeviceAlerts } from "./NewDeviceAlerts";
import { ProfileForm } from "./ProfileForm";
import { SessionsList } from "./SessionsList";

/** "بياناتي والأمان": structured personal identity, email & login methods, security alerts, and active device sessions. */
export function ProfilePanel() {
  const t = useTranslations("account.profile");
  const session = useSession();
  if (session.status !== "signedIn") return null;
  const { user } = session;

  return (
    <div className="flex flex-col gap-5">
      <h2 className="sr-only">{t("title")}</h2>

      <Card title={t("personalInfo")} icon={UserIcon} padding="md" className="gap-5">
        <AvatarEditor user={user} />
        <div className="border-t border-line pt-4">
          <ProfileForm user={user} />
        </div>
      </Card>

      <Card title={t("security")} icon={KeyIcon} padding="md" className="gap-4">
        <div className="rounded-control border border-line bg-paper/60 p-3.5">
          <EmailChange email={user.email} />
        </div>
        <div className="border-t border-line pt-4">
          <LoginMethods />
        </div>
        <div className="border-t border-line pt-4">
          <NewDeviceAlerts />
        </div>
      </Card>

      <Card title={t("sessions.title")} icon={ShieldIcon} padding="md" className="gap-4">
        <SessionsList hideHeading />
      </Card>
    </div>
  );
}
