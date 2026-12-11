"use client";
import { useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { api, apiMessage } from "@/lib/api";
import { Award, Medal, Plus, Trash2 } from "lucide-react";

interface AchievementItem {
  id: string;
  competitionName: string;
  sport?: string | null;
  date: string;
  medal: string;
  place?: number | null;
  description?: string | null;
}

interface MedalCounts {
  gold: number;
  silver: number;
  bronze: number;
}

export function AchievementsView() {
  const { t } = useApp();
  const [add, setAdd] = useState(false);
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [medalCounts, setMedalCounts] = useState<MedalCounts>({ gold: 0, silver: 0, bronze: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    async function fetchAchievements() {
      setLoading(true);
      setError("");
      try {
        const res = await api.get<{ items: AchievementItem[]; medalCounts: MedalCounts }>("/api/v1/achievements", { signal: controller.signal });
        if (active) {
          setAchievements(res.data.items);
          setMedalCounts(res.data.medalCounts);
        }
      } catch (requestError) {
        if (active && !controller.signal.aborted) setError(apiMessage(requestError, t("common.error")));
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchAchievements();
    return () => { active = false; controller.abort(); };
  }, [retry, t]);

  async function submitAchievement(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      await api.post("/api/v1/achievements", {
        competitionName: form.get("competitionName"),
        sport: form.get("sport") || null,
        date: form.get("date"),
        medal: form.get("medal"),
        place: form.get("place") ? Number(form.get("place")) : null,
        description: form.get("description") || null,
      });
      setAdd(false);
      setRetry((value) => value + 1);
    } catch (requestError) {
      setError(apiMessage(requestError, t("common.error")));
    } finally {
      setSaving(false);
    }
  }

  async function deleteAchievement(id: string) {
    try {
      await api.delete(`/api/v1/achievements/${id}`);
      setAchievements((current) => current.filter((achievement) => achievement.id !== id));
    } catch (requestError) {
      setError(apiMessage(requestError, t("common.error")));
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl py-12">
        <p role="status" className="text-muted text-lg">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">{t("nav.achievements")}</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t("achievements.title")}</h1>
          <p className="mt-2 text-muted">{t("achievements.subtitle")}</p>
        </div>
        <button onClick={() => setAdd(true)} className="btn-primary">
          <Plus size={18} />{t("achievements.add")}
        </button>
      </div>
      {error && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 text-red-500"><span>{error}</span><button onClick={() => setRetry((value) => value + 1)} className="btn-secondary">{t("common.retry")}</button></div>}
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <article className="card p-6" key="gold">
          <Medal size={28} className="text-amber-500" />
          <b className="mt-5 block text-3xl">{medalCounts.gold || 0}</b>
          <span className="text-sm text-muted">{t("achievements.gold")}</span>
        </article>
        <article className="card p-6" key="silver">
          <Medal size={28} className="text-zinc-400" />
          <b className="mt-5 block text-3xl">{medalCounts.silver || 0}</b>
          <span className="text-sm text-muted">{t("achievements.silver")}</span>
        </article>
        <article className="card p-6" key="bronze">
          <Medal size={28} className="text-orange-700" />
          <b className="mt-5 block text-3xl">{medalCounts.bronze || 0}</b>
          <span className="text-sm text-muted">{t("achievements.bronze")}</span>
        </article>
      </div>
      <section className="card mt-6 p-5 sm:p-7">
        <h2 className="text-xl font-bold">{t("achievements.history")}</h2>
        <div className="mt-5 space-y-3">
          {achievements.length === 0 && <p className="text-muted">{t("achievements.empty")}</p>}
          {achievements.map((a) => (
            <article
              key={a.id}
              className={`flex flex-col gap-4 border border-line p-4 sm:flex-row sm:items-center ${a.medal === "gold" ? "bg-amber-500/10 text-amber-500" : a.medal === "silver" ? "bg-zinc-400/10 text-zinc-400" : "bg-orange-700/10 text-orange-700"}`}
            >
              <span className={`grid size-12 shrink-0 place-items-center ${a.medal === "gold" ? "bg-amber-500/10 text-amber-500" : a.medal === "silver" ? "bg-zinc-400/10 text-zinc-400" : "bg-orange-700/10 text-orange-700"}`}>
                <Award />
              </span>
              <div className="flex-1">
                <h3 className="font-bold">{a.competitionName}</h3>
                <p className="text-sm text-muted">{a.sport ? t(`sport.${a.sport}`) : a.description || t("achievements.event")}</p>
              </div>
              <span className="text-sm text-muted">{new Date(a.date).toLocaleDateString()}</span>
              {a.place && <span className="text-sm text-muted">#{a.place}</span>}
              <span className="w-20 text-sm font-bold capitalize">{t(`achievements.${a.medal}`)}</span>
              <button onClick={() => deleteAchievement(a.id)} className="text-muted hover:text-red-500" aria-label={t("achievements.delete")}><Trash2 size={17} /></button>
            </article>
          ))}
        </div>
      </section>
      {add && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4">
          <form onSubmit={submitAchievement} className="card p-4 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{t("achievements.add")}</h2>
            {error && <p role="alert" className="mb-4 text-sm text-red-500">{error}</p>}
            <div className="grid gap-4 mb-4">
              <div>
                <label className="block text-sm text-muted mb-1">{t("achievements.name")}</label>
                <input name="competitionName" required minLength={2} maxLength={150} className="input" />
              </div>
              <div>
                <label className="block text-sm text-muted mb-1">{t("profile.sport")}</label>
                <select name="sport" className="input">
                  <option value="">{t("common.select")}</option>
                  {["Boxing","MMA","Football","Basketball","Tennis","Wrestling","Judo","Swimming","Athletics","Volleyball","Gymnastics","Weightlifting"].map((sport) => <option key={sport} value={sport}>{t(`sport.${sport}`)}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-muted mb-1">{t("achievements.date")}</label>
                <input name="date" required max={new Date().toISOString().slice(0, 10)} className="input" type="date" />
              </div>
              <div>
                <label className="block text-sm text-muted mb-1">{t("achievements.medal")}</label>
                <select name="medal" className="input">
                  {["none", "gold", "silver", "bronze"].map((medal) => <option key={medal} value={medal}>{t(`achievements.${medal}`)}</option>)}
                </select>
              </div>
              <input name="place" type="number" min={1} max={10000} placeholder={t("achievements.place")} className="input" />
              <textarea name="description" maxLength={500} placeholder={t("achievements.description")} className="input" />
            </div>
            <button disabled={saving} type="submit" className="btn-primary w-full mt-4 disabled:opacity-50">
              {saving ? t("common.loading") : t("common.save")}
            </button>
            <button type="button" onClick={() => setAdd(false)} className="btn-secondary w-full mt-2">
              {t("common.cancel")}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}