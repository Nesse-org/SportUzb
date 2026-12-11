"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { api, apiCode, apiMessage } from "@/lib/api";
import { useApp } from "@/components/providers/AppProviders";
import type { Role } from "@/types";

type Errors = Record<string, string>;
type RecoveryChannel = "email" | "telegram";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { t } = useApp();
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [forgot, setForgot] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [recoveryChannel, setRecoveryChannel] = useState<RecoveryChannel>("email");
  const [recoveryStep, setRecoveryStep] = useState<"request" | "reset">("request");

  const validate = (data: FormData) => {
    const nextErrors: Errors = {};
    const required = ["email", "password", ...(mode === "register" ? ["firstName", "lastName", "username"] : [])];
    required.forEach((key) => {
      if (!String(data.get(key) || "").trim()) nextErrors[key] = t("auth.required");
    });

    const email = String(data.get("email"));
    if (email && !/^\S+@\S+\.\S+$/.test(email)) nextErrors.email = t("auth.invalidEmail");

    if (mode === "register") {
      const password = String(data.get("password"));
      if (password && !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) {
        nextErrors.password = t("auth.passwordRule");
      }

      const username = String(data.get("username"));
      if (username && !/^[a-z0-9_.]{3,30}$/.test(username)) {
        nextErrors.username = t("auth.usernameRule");
      }
    }

    return nextErrors;
  };

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    const data = new FormData(event.currentTarget);
    const invalid = validate(data);
    setErrors(invalid);
    if (Object.keys(invalid).length) return;

    const payload =
      mode === "login"
        ? { email: data.get("email"), password: data.get("password") }
        : {
            firstName: data.get("firstName"),
            lastName: data.get("lastName"),
            username: data.get("username"),
            email: data.get("email"),
            password: data.get("password"),
            role: data.get("role") as Role,
          };

    setLoading(true);
    try {
      await api.post(`/api/v1/auth/${mode}`, payload);
      if (mode === "register") {
        setPendingEmail(String(payload.email));
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (requestError) {
      if (mode === "login" && apiCode(requestError) === "EMAIL_NOT_VERIFIED") {
        setPendingEmail(String(payload.email));
        setNotice(t("auth.verificationRequired"));
      } else {
        setError(apiMessage(requestError, t("auth.genericError")));
      }
    } finally {
      setLoading(false);
    }
  }

  async function verifyEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/api/v1/auth/verify-email", { email: pendingEmail, code: verificationCode });
      router.push("/dashboard");
      router.refresh();
    } catch (requestError) {
      setError(apiMessage(requestError, t("auth.genericError")));
    } finally {
      setLoading(false);
    }
  }

  async function resendVerificationCode() {
    setError("");
    setNotice("");
    setLoading(true);
    try {
      await api.post("/api/v1/auth/resend-verification", { email: pendingEmail });
      setNotice(t("auth.resendSent"));
    } catch (requestError) {
      setError(apiMessage(requestError, t("auth.genericError")));
    } finally {
      setLoading(false);
    }
  }

  async function requestPasswordCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      await api.post("/api/v1/auth/forgot-password", { email: recoveryEmail, channel: recoveryChannel });
      setRecoveryStep("reset");
      setNotice(t("auth.resetCodeSent"));
    } catch (requestError) {
      setError(apiMessage(requestError, t("auth.genericError")));
    } finally {
      setLoading(false);
    }
  }

  async function finishPasswordReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    setLoading(true);
    try {
      await api.post("/api/v1/auth/reset-password", {
        email: recoveryEmail,
        code: recoveryCode,
        password: form.get("password"),
      });
      setForgot(false);
      setRecoveryStep("request");
      setNotice(t("auth.passwordResetDone"));
      setRecoveryCode("");
    } catch (requestError) {
      setError(apiMessage(requestError, t("auth.genericError")));
    } finally {
      setLoading(false);
    }
  }

  // Keep fields in this form's tree: a nested component would remount on each render
  // and clear uncontrolled values when the password visibility button is clicked.
  function renderField(name: string, label: string, type = "text", hint?: string) {
    return (
      <label className="block">
        <span className="label">{label}</span>
        <div className="relative">
          <input
            name={name}
            type={type === "password" ? (show ? "text" : "password") : type}
            className="input pr-11"
            autoComplete={name === "password" ? (mode === "login" ? "current-password" : "new-password") : name}
            aria-invalid={!!errors[name]}
          />
          {type === "password" && (
            <button
              type="button"
              onClick={() => setShow((visible) => !visible)}
              className="absolute right-0 top-0 grid size-11 place-items-center text-muted"
              aria-label={t(show ? "auth.hide" : "auth.show")}
              aria-pressed={show}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>
        {(errors[name] || hint) && (
          <span className={`mt-1.5 block text-xs ${errors[name] ? "text-red-500" : "text-muted"}`}>
            {errors[name] || hint}
          </span>
        )}
      </label>
    );
  }

  if (pendingEmail) {
    return (
      <form onSubmit={verifyEmail} noValidate className="mt-8 space-y-5">
        <p className="text-sm text-muted">
          {notice || t("auth.verificationSent")}
          {!notice && <> <b>{pendingEmail}</b></>}
        </p>
        <label className="block">
          <span className="label">{t("auth.code")}</span>
          <input
            value={verificationCode}
            onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            className="input"
            required
          />
        </label>
        {notice && <p role="status" className="text-sm text-lime-500">{notice}</p>}
        {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
        <button disabled={loading || verificationCode.length !== 6} className="btn-primary w-full">
          {loading ? <Loader2 className="animate-spin" size={18} /> : t("auth.verifyEmail")}
        </button>
        <button type="button" disabled={loading} onClick={resendVerificationCode} className="btn-secondary w-full">
          {t("auth.resendCode")}
        </button>
      </form>
    );
  }

  if (mode === "login" && forgot) {
    return (
      <div className="mt-8 space-y-5">
        <button type="button" onClick={() => { setForgot(false); setError(""); setNotice(""); }} className="text-sm text-muted underline">
          {t("auth.backToLogin")}
        </button>
        {recoveryStep === "request" ? (
          <form onSubmit={requestPasswordCode} className="space-y-5">
            <label className="block">
              <span className="label">{t("auth.email")}</span>
              <input
                type="email"
                value={recoveryEmail}
                onChange={(event) => setRecoveryEmail(event.target.value)}
                autoComplete="email"
                required
                className="input"
              />
            </label>
            <label className="block">
              <span className="label">{t("auth.resetChannel")}</span>
              <select value={recoveryChannel} onChange={(event) => setRecoveryChannel(event.target.value as RecoveryChannel)} className="input">
                <option value="email">{t("auth.emailChannel")}</option>
                <option value="telegram">{t("auth.telegramChannel")}</option>
              </select>
            </label>
            {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
            <button disabled={loading} className="btn-primary w-full">
              {loading ? <Loader2 className="animate-spin" size={18} /> : t("auth.sendCode")}
            </button>
          </form>
        ) : (
          <form onSubmit={finishPasswordReset} className="space-y-5">
            <p role="status" className="text-sm text-muted">{notice}</p>
            <label className="block">
              <span className="label">{t("auth.code")}</span>
              <input
                value={recoveryCode}
                onChange={(event) => setRecoveryCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                className="input"
              />
            </label>
            <label className="block">
              <span className="label">{t("auth.newPassword")}</span>
              <input name="password" type={show ? "text" : "password"} minLength={8} required className="input" />
            </label>
            {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
            <button disabled={loading || recoveryCode.length !== 6} className="btn-primary w-full">
              {loading ? <Loader2 className="animate-spin" size={18} /> : t("auth.resetPassword")}
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 space-y-5">
      {mode === "register" && (
        <div className="grid gap-5 sm:grid-cols-2">
          {renderField("firstName", t("auth.firstName"))}
          {renderField("lastName", t("auth.lastName"))}
        </div>
      )}
      {mode === "register" && renderField("username", t("auth.username"), "text", t("auth.usernameRule"))}
      {renderField("email", t("auth.email"), "email")}
      {renderField("password", t("auth.password"), "password", mode === "register" ? t("auth.minPassword") : undefined)}

      {mode === "register" ? (
        <fieldset>
          <legend className="label">{t("auth.role")}</legend>
          <div className="grid grid-cols-3 gap-2">
            {(["athlete", "coach", "organization"] as Role[]).map((role, index) => (
              <label key={role} className="cursor-pointer">
                <input className="peer sr-only" type="radio" name="role" value={role} defaultChecked={index === 0} />
                <span className="grid min-h-12 place-items-center border border-line px-2 text-center text-xs font-semibold transition peer-checked:border-lime-400 peer-checked:bg-lime-400/10">
                  {t(`auth.${role}`)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="accent-lime-400" />
            {t("auth.remember")}
          </label>
          <button type="button" onClick={() => { setForgot(true); setError(""); setNotice(""); }} className="font-semibold text-lime-500">
            {t("auth.forgot")}
          </button>
        </div>
      )}

      {notice && <p role="status" className="text-sm text-lime-500">{notice}</p>}
      {error && (
        <div role="alert" className="flex gap-2 border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
          <AlertCircle className="shrink-0" size={18} />
          {error}
        </div>
      )}
      <button disabled={loading} className="btn-primary w-full">
        {loading ? <Loader2 className="animate-spin" size={18} /> : mode === "login" ? t("auth.signIn") : t("auth.create")}
      </button>
      <p className="text-center text-sm text-muted">
        {t(mode === "login" ? "auth.noAccount" : "auth.haveAccount")}{" "}
        <Link
          className="font-bold text-ink underline decoration-lime-400 underline-offset-4"
          href={mode === "login" ? "/register" : "/login"}
        >
          {t(mode === "login" ? "auth.create" : "auth.signIn")}
        </Link>
      </p>
    </form>
  );
}
