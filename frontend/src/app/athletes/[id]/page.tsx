"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Award, CalendarDays, MapPin, ShieldCheck, Users } from "lucide-react";
import { api, apiMessage } from "@/lib/api";
import { useApp } from "@/components/providers/AppProviders";

interface PublicAthlete {
  sport: string;
  age: number | null;
  country: string | null;
  city: string | null;
  weightCategory: string | null;
  heightCm: number | null;
  experienceYears: number;
  experienceLevel: string;
  bio: string | null;
  teamName: string | null;
  statsAchievements: number;
  statsGold: number;
  statsSilver: number;
  statsBronze: number;
  statsCompetitions: number;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    fullName: string;
    username: string;
    initials: string;
    avatar: { url?: string };
    isVerifiedAccount: boolean;
    createdAt: string;
    followersCount: number;
    followingCount: number;
  };
}

export default function AthletePage() {
  const params = useParams<{ id: string }>();
  const { t } = useApp();
  const [athlete, setAthlete] = useState<PublicAthlete | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError("");

    api.get<{ athlete: PublicAthlete }>(`/api/v1/athletes/${encodeURIComponent(params.id)}`, { signal: controller.signal })
      .then(({ data }) => {
        if (active) setAthlete(data.athlete);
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
  }, [params.id, retry, t]);

  return (
    <main className="min-h-screen">
      <header className="border-b border-line bg-surface">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/" className="font-black tracking-wide">ATHLETIX</Link>
          <Link href="/explore" className="text-sm font-semibold text-lime-500">{t("nav.explore")}</Link>
        </div>
      </header>
      <div className="container-page max-w-5xl py-8">
        {loading ? (
          <p role="status" className="py-12 text-center text-muted">{t("common.loading")}</p>
        ) : error || !athlete ? (
          <div className="py-12 text-center">
            <p role="alert" className="text-red-500">{error || t("profile.notFound")}</p>
            {error && <button onClick={() => setRetry((value) => value + 1)} className="btn-secondary mt-4">{t("common.retry")}</button>}
            <div><Link href="/explore" className="btn-secondary mt-4">{t("common.back")}</Link></div>
          </div>
        ) : (
          <>
            <section className="card overflow-hidden">
              <div className="h-44 bg-[linear-gradient(115deg,#1a2e05,#365314_45%,#101410)] sm:h-56" />
              <div className="px-5 pb-7 sm:px-8">
                <div className="-mt-12 flex flex-col gap-5 sm:flex-row sm:items-end">
                  <div className="grid size-24 place-items-center border-4 border-surface bg-lime-400 text-2xl font-black text-lime-950 sm:size-28">
                    {athlete.user.initials}
                  </div>
                  <div className="pb-1">
                    <h1 className="flex items-center gap-2 text-2xl font-black sm:text-3xl">
                      {athlete.user.fullName}
                      {athlete.user.isVerifiedAccount && <ShieldCheck className="text-lime-500" size={20} aria-label={t("profile.verified")} />}
                    </h1>
                    <p className="mt-1 text-muted">@{athlete.user.username} · {t(`sport.${athlete.sport}`)}</p>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
                  {(athlete.city || athlete.country) && <span className="flex items-center gap-1.5"><MapPin size={16} />{[athlete.city, athlete.country].filter(Boolean).join(", ")}</span>}
                  {athlete.age !== null && <span className="flex items-center gap-1.5"><CalendarDays size={16} />{athlete.age} {t("profile.yearsOld")}</span>}
                  <span className="flex items-center gap-1.5"><Users size={16} />{athlete.user.followersCount} {t("dashboard.followers")}</span>
                </div>
              </div>
            </section>

            <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                [t("profile.achievements"), athlete.statsAchievements],
                [t("profile.gold"), athlete.statsGold],
                [t("profile.competitions"), athlete.statsCompetitions],
                [t("profile.experience"), `${t(`explore.level.${athlete.experienceLevel}`)} · ${athlete.experienceYears}`],
              ].map(([label, value]) => (
                <article key={String(label)} className="card p-5">
                  <Award className="text-lime-500" size={20} />
                  <b className="mt-3 block text-xl">{value}</b>
                  <span className="text-sm text-muted">{label}</span>
                </article>
              ))}
            </section>

            {(athlete.bio || athlete.weightCategory || athlete.heightCm || athlete.teamName) && (
              <section className="card mt-6 p-6">
                <h2 className="text-xl font-bold">{t("profile.about")}</h2>
                {athlete.bio && <p className="mt-4 whitespace-pre-wrap text-muted">{athlete.bio}</p>}
                <div className="mt-4 flex flex-wrap gap-5 text-sm text-muted">
                  {athlete.weightCategory && <span>{t("profile.weightCategory")}: {athlete.weightCategory}</span>}
                  {athlete.heightCm && <span>{t("profile.height")}: {athlete.heightCm} cm</span>}
                  {athlete.teamName && <span>{t("profile.team")}: {athlete.teamName}</span>}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
