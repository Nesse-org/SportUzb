"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Award, Loader2, Trophy, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { api, apiMessage } from "@/lib/api";

interface DashboardAchievement {
  id: string;
  competitionName: string;
  sport: string | null;
  date: string;
  medal: string;
}

interface DashboardCompetition {
  id: string;
  title: string;
  sport: string;
  date: string;
  city: string | null;
  country: string | null;
}

interface DashboardData {
  user: { firstName: string; lastName: string };
  stats: {
    followers: number;
    following: number;
    achievements: number;
    competitions: number;
    profileCompletion: number;
  };
  recentAchievements: DashboardAchievement[];
  upcomingCompetitions: DashboardCompetition[];
}

export function Dashboard() {
  const { t } = useApp();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError("");

    api.get<DashboardData>("/api/v1/dashboard/stats", { signal: controller.signal })
      .then(({ data: result }) => {
        if (active) setData(result);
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

  if (loading) {
    return (
      <div role="status" className="grid min-h-[50vh] place-items-center">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-lime-400" />
          <p className="mt-3 text-sm text-muted">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-7xl py-12 text-center">
        <p role="alert" className="text-red-500">{error || t("common.error")}</p>
        <button onClick={() => setRetry((value) => value + 1)} className="btn-secondary mt-4">{t("common.retry")}</button>
      </div>
    );
  }

  const stats: Array<{ icon: LucideIcon; value: number; label: string }> = [
    { icon: Users, value: data.stats.followers, label: "followers" },
    { icon: Users, value: data.stats.following, label: "following" },
    { icon: Award, value: data.stats.achievements, label: "achievements" },
    { icon: Trophy, value: data.stats.competitions, label: "competitions" },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">{t("nav.dashboard")}</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t("dashboard.hello")}, {data.user.firstName}</h1>
          <p className="mt-2 text-muted">{t("dashboard.subtitle")}</p>
        </div>
        <Link href="/profile" className="btn-secondary">{t("nav.profile")}</Link>
      </div>

      <section className="card mt-8 grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_280px] lg:items-center">
        <div>
          <div className="flex justify-between text-sm">
            <b>{t("dashboard.complete")}</b>
            <b className="text-lime-500">{data.stats.profileCompletion}%</b>
          </div>
          <div className="mt-3 h-2 bg-canvas">
            <div className="h-full bg-lime-400 transition-all" style={{ width: `${data.stats.profileCompletion}%` }} />
          </div>
          <p className="mt-3 text-sm text-muted">{t("dashboard.completeHint")}</p>
        </div>
        <Link href="/profile" className="btn-primary">{t("dashboard.finish")}</Link>
      </section>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ icon: Icon, value, label }) => (
          <article className="card p-5" key={label}>
            <span className="grid size-10 place-items-center bg-lime-400/10 text-lime-500"><Icon size={20} /></span>
            <b className="mt-5 block text-3xl">{value}</b>
            <span className="text-sm text-muted">{t(`dashboard.${label}`)}</span>
          </article>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{t("dashboard.recentAchievements")}</h2>
            <Link href="/achievements" className="text-sm font-bold text-lime-500">{t("common.view")}</Link>
          </div>
          {data.recentAchievements.length === 0 ? (
            <p className="mt-4 text-sm text-muted">{t("achievements.empty")}</p>
          ) : (
            <div className="mt-4 divide-y divide-line">
              {data.recentAchievements.map((achievement) => (
                <div key={achievement.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">{achievement.competitionName}</p>
                    <p className="text-sm text-muted">{achievement.sport ? t(`sport.${achievement.sport}`) : t(`achievements.${achievement.medal}`)}</p>
                  </div>
                  <time className="text-sm text-muted">{new Date(achievement.date).toLocaleDateString()}</time>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{t("dashboard.upcoming")}</h2>
            <Link href="/competitions" className="text-sm font-bold text-lime-500">{t("common.view")}</Link>
          </div>
          {data.upcomingCompetitions.length === 0 ? (
            <p className="mt-4 text-sm text-muted">{t("competitions.empty")}</p>
          ) : (
            <div className="mt-4 divide-y divide-line">
              {data.upcomingCompetitions.map((competition) => (
                <Link key={competition.id} href={`/competitions/${competition.id}`} className="block py-3">
                  <p className="font-semibold">{competition.title}</p>
                  <p className="text-sm text-muted">{t(`sport.${competition.sport}`)} · {new Date(competition.date).toLocaleDateString()} · {[competition.city, competition.country].filter(Boolean).join(", ") || "—"}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
