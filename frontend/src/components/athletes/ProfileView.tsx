"use client";

import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Pencil, Ruler, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { api, apiMessage } from "@/lib/api";
import { EXPERIENCE_LEVELS, SPORTS } from "@/lib/constants";
import type { AthleteProfile, User } from "@/types";

interface ProfileDraft {
  sport: string;
  birthDate: string;
  country: string;
  city: string;
  weightCategory: string;
  heightCm: string;
  experienceYears: string;
  experienceLevel: string;
  bio: string;
  teamName: string;
}

const emptyDraft: ProfileDraft = {
  sport: "",
  birthDate: "",
  country: "",
  city: "",
  weightCategory: "",
  heightCm: "",
  experienceYears: "0",
  experienceLevel: "beginner",
  bio: "",
  teamName: "",
};

function toDraft(profile: AthleteProfile | null): ProfileDraft {
  if (!profile) return emptyDraft;
  return {
    sport: profile.sport,
    birthDate: profile.birthDate?.slice(0, 10) || "",
    country: profile.country || "",
    city: profile.city || "",
    weightCategory: profile.weightCategory || "",
    heightCm: profile.heightCm?.toString() || "",
    experienceYears: profile.experienceYears.toString(),
    experienceLevel: profile.experienceLevel,
    bio: profile.bio || "",
    teamName: profile.teamName || "",
  };
}

export function ProfileView() {
  const { t } = useApp();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AthleteProfile | null>(null);
  const [draft, setDraft] = useState<ProfileDraft>(emptyDraft);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError("");

    api.get<{ user: User; profile: AthleteProfile | null }>("/api/v1/athletes/me/profile", { signal: controller.signal })
      .then(({ data }) => {
        if (active) {
          setUser(data.user);
          setProfile(data.profile);
          setDraft(toDraft(data.profile));
        }
      })
      .catch((requestError: unknown) => {
        if (active && !controller.signal.aborted) setError(apiMessage(requestError, t("common.error")));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [retry, t]);

  function updateDraft(field: keyof ProfileDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaveError("");
    setSaved(false);
    const payload = {
      sport: draft.sport,
      birthDate: draft.birthDate || null,
      country: draft.country.trim() || null,
      city: draft.city.trim() || null,
      weightCategory: draft.weightCategory.trim() || null,
      heightCm: draft.heightCm ? Number(draft.heightCm) : null,
      experienceYears: Number(draft.experienceYears),
      experienceLevel: draft.experienceLevel,
      bio: draft.bio.trim() || null,
      teamName: draft.teamName.trim() || null,
    };

    try {
      const { data } = await api.patch<{ profile: AthleteProfile }>("/api/v1/athletes/me/profile", payload);
      setProfile(data.profile);
      setDraft(toDraft(data.profile));
      setEditing(false);
      setSaved(true);
    } catch (requestError) {
      setSaveError(apiMessage(requestError, t("common.error")));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p role="status" className="mx-auto max-w-6xl py-12 text-center text-muted">{t("common.loading")}</p>;
  }

  if (error || !user) {
    return (
      <div className="mx-auto max-w-6xl py-12 text-center">
        <p role="alert" className="text-red-500">{error || t("common.error")}</p>
        <button onClick={() => setRetry((value) => value + 1)} className="btn-secondary mt-4">{t("common.retry")}</button>
      </div>
    );
  }

  const initials = `${user.firstName[0] || ""}${user.lastName[0] || ""}`.toUpperCase();
  const birthDate = profile?.birthDate ? new Date(profile.birthDate) : null;
  const today = new Date();
  const age = birthDate
    ? today.getUTCFullYear() - birthDate.getUTCFullYear() -
      (today.getUTCMonth() < birthDate.getUTCMonth() ||
      (today.getUTCMonth() === birthDate.getUTCMonth() && today.getUTCDate() < birthDate.getUTCDate()) ? 1 : 0)
    : null;

  return (
    <div className="mx-auto max-w-6xl">
      <section className="card overflow-hidden">
        <div className="h-44 bg-[linear-gradient(115deg,#1a2e05,#365314_45%,#101410)] sm:h-56" />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="grid size-24 place-items-center border-4 border-surface bg-lime-400 text-2xl font-black text-lime-950 sm:size-28">
                {initials}
              </div>
              <div className="pb-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black sm:text-3xl">{user.fullName || `${user.firstName} ${user.lastName}`}</h1>
                  {user.isVerifiedAccount && <ShieldCheck className="text-lime-500" size={20} aria-label={t("profile.verified")} />}
                </div>
                <p className="mt-1 text-muted">@{user.username}{profile ? ` · ${t(`sport.${profile.sport}`)}` : ""}</p>
              </div>
            </div>
            <button onClick={() => { setDraft(toDraft(profile)); setSaveError(""); setEditing(true); }} className="btn-primary">
              <Pencil size={16} />{t("common.edit")}
            </button>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {(profile?.city || profile?.country) && (
              <span className="flex items-center gap-1.5"><MapPin size={16} />{[profile.city, profile.country].filter(Boolean).join(", ")}</span>
            )}
            {age !== null && <span className="flex items-center gap-1.5"><CalendarDays size={16} />{age} {t("profile.yearsOld")}</span>}
            {profile?.heightCm && <span className="flex items-center gap-1.5"><Ruler size={16} />{profile.heightCm} cm</span>}
          </div>
        </div>
      </section>

      {saved && <p role="status" className="mt-4 text-sm text-lime-500">{t("profile.saved")}</p>}
      {profile ? (
        <section className="card mt-6 p-5 sm:p-7">
          <h2 className="text-xl font-bold">{t("profile.about")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <p><span className="text-muted">{t("profile.experience")}: </span>{t(`explore.level.${profile.experienceLevel}`)} · {profile.experienceYears} {t("profile.years")}</p>
            {profile.weightCategory && <p><span className="text-muted">{t("profile.weight")}: </span>{profile.weightCategory}</p>}
            {profile.teamName && <p><span className="text-muted">{t("profile.team")}: </span>{profile.teamName}</p>}
          </div>
          {profile.bio && <p className="mt-5 whitespace-pre-wrap text-muted">{profile.bio}</p>}
        </section>
      ) : (
        <p className="card mt-6 p-6 text-muted">{t("profile.empty")}</p>
      )}

      {editing && (
        <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/70 p-4">
          <form onSubmit={saveProfile} className="card my-auto w-full max-w-2xl space-y-4 p-6">
            <h2 className="text-xl font-bold">{t("profile.editTitle")}</h2>
            {saveError && <p role="alert" className="text-sm text-red-500">{saveError}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className="label">{t("profile.sport")}</span>
                <select required value={draft.sport} onChange={(event) => updateDraft("sport", event.target.value)} className="input">
                  <option value="">{t("common.select")}</option>
                  {SPORTS.map((item) => <option key={item} value={item}>{t(`sport.${item}`)}</option>)}
                </select>
              </label>
              <label>
                <span className="label">{t("profile.birthDate")}</span>
                <input type="date" max={new Date().toISOString().slice(0, 10)} value={draft.birthDate} onChange={(event) => updateDraft("birthDate", event.target.value)} className="input" />
              </label>
              <label>
                <span className="label">{t("profile.country")}</span>
                <input maxLength={80} value={draft.country} onChange={(event) => updateDraft("country", event.target.value)} className="input" />
              </label>
              <label>
                <span className="label">{t("profile.city")}</span>
                <input maxLength={80} value={draft.city} onChange={(event) => updateDraft("city", event.target.value)} className="input" />
              </label>
              <label>
                <span className="label">{t("profile.weightCategory")}</span>
                <input maxLength={40} value={draft.weightCategory} onChange={(event) => updateDraft("weightCategory", event.target.value)} className="input" />
              </label>
              <label>
                <span className="label">{t("profile.height")}</span>
                <input type="number" min={80} max={260} value={draft.heightCm} onChange={(event) => updateDraft("heightCm", event.target.value)} className="input" />
              </label>
              <label>
                <span className="label">{t("profile.experienceYears")}</span>
                <input type="number" min={0} max={80} value={draft.experienceYears} onChange={(event) => updateDraft("experienceYears", event.target.value)} className="input" />
              </label>
              <label>
                <span className="label">{t("profile.experience")}</span>
                <select value={draft.experienceLevel} onChange={(event) => updateDraft("experienceLevel", event.target.value)} className="input">
                  {EXPERIENCE_LEVELS.map((item) => <option key={item} value={item}>{t(`explore.level.${item}`)}</option>)}
                </select>
              </label>
              <label className="sm:col-span-2">
                <span className="label">{t("profile.team")}</span>
                <input maxLength={100} value={draft.teamName} onChange={(event) => updateDraft("teamName", event.target.value)} className="input" />
              </label>
              <label className="sm:col-span-2">
                <span className="label">{t("profile.bio")}</span>
                <textarea maxLength={1000} rows={4} value={draft.bio} onChange={(event) => updateDraft("bio", event.target.value)} className="input resize-y" />
              </label>
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary">{t("common.cancel")}</button>
              <button disabled={saving} className="btn-primary disabled:opacity-50">{saving ? t("common.loading") : t("common.save")}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
