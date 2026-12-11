"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { api, apiMessage } from "@/lib/api";
import { LogOut } from "lucide-react";

export function SettingsView() {
  const { t, locale, setLocale, theme, setTheme } = useApp();
  const router = useRouter();
  const [tab, setTab] = useState("account");
  const [telegramCode, setTelegramCode] = useState("");
  const [telegramCodeLoading, setTelegramCodeLoading] = useState(false);
  const [telegramLinkError, setTelegramLinkError] = useState("");
  const tabs = ["account", "language", "theme", "security"] as const;

  async function createTelegramLinkCode() {
    setTelegramCodeLoading(true);
    setTelegramLinkError("");
    setTelegramCode("");
    try {
      const { data } = await api.post<{ code: string }>("/api/v1/auth/telegram/link-code");
      setTelegramCode(data.code);
    } catch (error) {
      setTelegramLinkError(apiMessage(error, t("auth.genericError")));
    } finally {
      setTelegramCodeLoading(false);
    }
  }

  async function logout() {
    try {
      await api.post("/api/v1/auth/logout");
    } finally {
      router.push("/login");
    }
  }

  async function fetchUser() {
    try {
      const res = await api.get("/api/v1/auth/me", { withCredentials: true });
      const user = res.data.user || res.data.data?.user;
      if (user) {
        setLocale(user.locale || "uz");
        setTheme(user.theme || "dark");
      }
    } catch (e) {
      // ignore
    }
  }

  useEffect(() => {
    fetchUser();
  }, [t]);

  return (
    <div className="mx-auto max-w-5xl">
      <p className="eyebrow">{t("nav.settings")}</p>
      <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t("settings.title")}</h1>
      <p className="mt-2 text-muted">{t("settings.subtitle")}</p>
      <div className="mt-8 grid gap-6 md:grid-cols-[220px_1fr]">
        <nav className="card h-fit p-2">
          {tabs.map((key) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex w-full items-center gap-3 px-3 py-3 text-sm font-semibold ${tab === key ? "bg-lime-400 text-lime-950" : "text-muted hover:bg-canvas hover:text-ink"}`}
            >
              <span className="size-18" />{t(`settings.${key}`)}
            </button>
          ))}
        </nav>
        <section className="card min-h-[400px] p-6 sm:p-8">
          {tab === "account" && (
            <>
              <h2 className="text-xl font-bold">{t("settings.account")}</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label>
                  <span className="label">{t("auth.firstName")}</span>
                  <input
                    defaultValue=""
                    className="input"
                    readOnly
                    placeholder={t("auth.firstNamePlaceholder")}
                  />
                </label>
                <label>
                  <span className="label">{t("auth.lastName")}</span>
                  <input
                    defaultValue=""
                    className="input"
                    readOnly
                    placeholder={t("auth.lastNamePlaceholder")}
                  />
                </label>
                <label>
                  <span className="label">{t("auth.email")}</span>
                  <input
                    defaultValue=""
                    className="input"
                    readOnly
                    placeholder={t("auth.emailPlaceholder")}
                  />
                </label>
                <label>
                  <span className="label">{t("auth.username")}</span>
                  <input
                    defaultValue=""
                    className="input"
                    readOnly
                    placeholder={t("auth.usernamePlaceholder")}
                  />
                </label>
              </div>
              <p className="mt-5 text-sm text-muted">{t("profile.unavailable")}</p>
              <button onClick={logout} className="btn-secondary mt-8 text-red-500">
                <LogOut size={17} />{t("nav.logout")}
              </button>
            </>
          )}
          {tab === "language" && (
            <>
              <h2 className="text-xl font-bold">{t("settings.language")}</h2>
              <p className="mt-2 text-muted">{t("settings.languageDescription")}</p>
              <div className="mt-4 space-y-3">
                <button
                  onClick={() => setLocale("uz")}
                  className={`flex items-center gap-2 px-4 py-2 border rounded ${locale === "uz" ? "bg-lime-400 text-lime-950" : "text-muted hover:bg-canvas hover:text-ink"}`}
                >
                  Uzbek
                </button>
                <button
                  onClick={() => setLocale("ru")}
                  className={`flex items-center gap-2 px-4 py-2 border rounded ${locale === "ru" ? "bg-lime-400 text-lime-950" : "text-muted hover:bg-canvas hover:text-ink"}`}
                >
                  Russian
                </button>
                <button
                  onClick={() => setLocale("en")}
                  className={`flex items-center gap-2 px-4 py-2 border rounded ${locale === "en" ? "bg-lime-400 text-lime-950" : "text-muted hover:bg-canvas hover:text-ink"}`}
                >
                  English
                </button>
              </div>
            </>
          )}
          {tab === "theme" && (
            <>
              <h2 className="text-xl font-bold">{t("settings.theme")}</h2>
              <p className="mt-2 text-muted">{t("settings.themeDescription")}</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setTheme("light")}
                  className={`rounded bg-canvas ${theme === "light" ? "border-lime-400 text-lime-600" : "text-muted hover:bg-canvas hover:text-ink"}`}
                >
                  Light
                </button>
                <button
                  onClick={() => setTheme("dark")}
                  className={`rounded bg-canvas ${theme === "dark" ? "border-lime-400 text-lime-600" : "text-muted hover:bg-canvas hover:text-ink"}`}
                >
                  Dark
                </button>
              </div>
            </>
          )}
          {tab === "security" && (
            <>
              <h2 className="text-xl font-bold">{t("settings.security")}</h2>
              <p className="mt-2 text-muted">{t("settings.securityDescription")}</p>
              <div className="mt-6 border border-line p-4">
                <h3 className="font-semibold">{t("settings.linkTelegram")}</h3>
                <p className="mt-2 text-sm text-muted">{t("settings.linkTelegramHint")}</p>
                <button
                  type="button"
                  disabled={telegramCodeLoading}
                  onClick={createTelegramLinkCode}
                  className="btn-secondary mt-4 disabled:opacity-50"
                >
                  {telegramCodeLoading ? t("common.loading") : t("settings.linkTelegram")}
                </button>
                {telegramCode && (
                  <p role="status" className="mt-4 text-sm">
                    {t("settings.telegramLinkedCode")}: <code className="font-bold">{telegramCode}</code>
                    <span className="block text-muted">/link {telegramCode}</span>
                  </p>
                )}
                {telegramLinkError && <p role="alert" className="mt-3 text-sm text-red-500">{telegramLinkError}</p>}
              </div>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-sm text-muted mb-2">
                    {t("settings.changePassword")}
                  </label>
                  <input
                    type="password"
                    className="input w-full"
                    placeholder={t("settings.oldPasswordPlaceholder")}
                  />
                </div>
                <div>
                  <label className="block text-sm text-muted mb-2">
                    {t("settings.newPassword")}
                  </label>
                  <input
                    type="password"
                    className="input w-full"
                    placeholder={t("settings.newPasswordPlaceholder")}
                  />
                </div>
                <button
                  onClick={() => {
                    // TODO: implement password change via API
                  }}
                  className="btn-primary w-full"
                >
                  {t("settings.changePasswordBtn")}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}