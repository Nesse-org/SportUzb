"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Dumbbell,
  Search,
  ShieldCheck,
  Trophy,
  UserRoundPlus,
  Users,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Logo } from "@/components/ui/Logo";
import { AthleteCard } from "@/components/athletes/AthleteCard";
import { useApp } from "@/components/providers/AppProviders";
import { api, apiMessage } from "@/lib/api";
import { SPORTS } from "@/lib/constants";
import type { Athlete, SportsResult } from "@/types";

const steps = [
  { icon: UserRoundPlus, key: "step1" },
  { icon: Trophy, key: "step2" },
  { icon: Search, key: "step3" },
];

const audiences = [
  { icon: Dumbbell, title: "athletes", items: ["a1", "a2", "a3"] },
  { icon: Users, title: "coaches", items: ["c1", "c2", "c3"] },
];

export default function Home() {
  const { t, locale } = useApp();
  const [featured, setFeatured] = useState<Athlete[]>([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [featuredError, setFeaturedError] = useState("");
  const [sportsResults, setSportsResults] = useState<SportsResult[]>([]);
  const [unavailableSports, setUnavailableSports] = useState<string[]>([]);
  const [resultsIssues, setResultsIssues] = useState<string[]>([]);
  const [resultsLoading, setResultsLoading] = useState(true);
  const [resultsError, setResultsError] = useState("");

  useEffect(() => {
    let active = true;
    api.get<{ athletes: Athlete[] }>("/api/v1/athletes/featured")
      .then(({ data }) => {
        if (active) setFeatured(data.athletes);
      })
      .catch((error: unknown) => {
        if (active) setFeaturedError(apiMessage(error, t("common.error")));
      })
      .finally(() => {
        if (active) setFeaturedLoading(false);
      });
    return () => {
      active = false;
    };
  }, [t]);

  useEffect(() => {
    let active = true;
    api.get<{
      results: SportsResult[];
      unavailableSports: string[];
      issues: string[];
    }>("/api/v1/sports/results")
      .then(({ data }) => {
        if (!active) return;
        setSportsResults(data.results);
        setUnavailableSports(data.unavailableSports);
        setResultsIssues(data.issues);
      })
      .catch((error: unknown) => {
        if (active) setResultsError(apiMessage(error, t("landing.resultsError")));
      })
      .finally(() => {
        if (active) setResultsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [t]);

  const resultLocale = locale === "uz" ? "uz-UZ" : locale === "ru" ? "ru-RU" : "en-US";
  const spotlightResult = sportsResults.find((result) => result.athletes.some((athlete) => athlete.image))
    || sportsResults[0]
    || null;

  return (
    <>
      <PublicHeader />
      <main>
        <section className="sports-hero relative isolate overflow-hidden border-b border-line">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute inset-0 opacity-[.07] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:48px_48px]" />
            <div className="absolute -right-32 -top-20 h-[700px] w-[65%] rotate-[-12deg] bg-gradient-to-br from-red-600/25 via-red-950/10 to-transparent blur-3xl" />
            <div className="absolute right-0 top-0 hidden h-full w-[40%] bg-red-600/[0.04] [clip-path:polygon(35%_0,100%_0,100%_100%,0_100%)] lg:block" />
            <div className="absolute right-8 top-10 hidden select-none text-[20rem] font-black leading-none tracking-[-.1em] text-white/[0.025] lg:block">AX</div>
          </div>
          <div className="container-page relative grid min-h-[680px] items-center gap-14 py-20 lg:grid-cols-[1.1fr_.9fr]">
            <div>
              <span className="mb-5 block h-1 w-14 bg-red-600" />
              <p className="eyebrow mb-5">{t("landing.eyebrow")}</p>
              <h1 className="max-w-3xl text-5xl font-black leading-[.96] tracking-[-.05em] sm:text-7xl">
                {t("landing.title")}
                <span className="mt-2 block text-red-500">{t("landing.title2")}</span>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-muted">{t("landing.subtitle")}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/register" className="btn-primary">
                  {t("landing.primary")}<ArrowRight size={17} />
                </Link>
                <Link href="/explore" className="btn-secondary">{t("landing.secondary")}</Link>
              </div>
              <p className="mt-7 flex items-center gap-2 text-sm text-muted">
                <ShieldCheck size={17} className="text-red-500" />{t("landing.trusted")}
              </p>
            </div>
            <div className="relative mt-8 lg:mt-0">
              <div className="absolute -inset-10 bg-red-600/10 blur-3xl" />
              {spotlightResult ? (
                <article className="card group relative isolate min-h-[480px] overflow-hidden border-t-2 border-t-red-600 p-0 shadow-2xl">
                  <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#101014]">
                    {spotlightResult.image && (
                      <div
                        className="absolute inset-0 scale-100 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                        style={{ backgroundImage: `url("${spotlightResult.image}")` }}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/20" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/25" />
                    {!spotlightResult.image && (
                      <span className="absolute right-4 top-12 text-7xl font-black uppercase tracking-tight text-white/[0.07]">
                        {spotlightResult.sport}
                      </span>
                    )}
                  </div>
                  <div className="relative z-10 flex min-h-[480px] flex-col justify-between gap-5 p-5 sm:p-7">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[.2em] text-red-400">{t("landing.resultsSpotlight")}</p>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-white/75">{spotlightResult.sport} · {spotlightResult.league}</p>
                      </div>
                      <time dateTime={spotlightResult.date} className="shrink-0 text-xs text-white/65">
                        {new Intl.DateTimeFormat(resultLocale, { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${spotlightResult.date}T12:00:00`))}
                      </time>
                    </div>

                    {spotlightResult.athletes.length > 0 ? (
                      <div className="flex flex-1 items-end justify-center gap-2 sm:gap-6">
                        {spotlightResult.athletes.map((athlete) => (
                          <div key={athlete.name} className="flex min-w-0 flex-col items-center text-center">
                            {athlete.image ? (
                              <span
                                role="img"
                                aria-label={athlete.name}
                                className="h-48 w-32 bg-contain bg-bottom bg-no-repeat sm:h-56 sm:w-40"
                                style={{ backgroundImage: `url("${athlete.image}")` }}
                              />
                            ) : (
                              <span className="grid size-24 place-items-center rounded-full bg-red-600/20 text-2xl font-bold text-red-400">
                                {athlete.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}
                              </span>
                            )}
                            <p className="mt-2 max-w-36 text-xs font-bold uppercase leading-snug text-white sm:text-sm">{athlete.name}</p>
                            {athlete.result && (
                              <p className={`mt-1 text-[10px] font-bold uppercase tracking-wider ${athlete.result.toUpperCase() === "WIN" ? "text-emerald-400" : "text-white/50"}`}>
                                {athlete.result}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : spotlightResult.home && spotlightResult.away && (
                      <div className="flex flex-1 items-center justify-center gap-3 sm:gap-5">
                        {spotlightResult.homeBadge && (
                          <span
                            role="img"
                            aria-label={`${spotlightResult.home} logo`}
                            className="size-16 shrink-0 rounded-full bg-white bg-contain bg-center bg-no-repeat p-2 sm:size-20"
                            style={{ backgroundImage: `url("${spotlightResult.homeBadge}")` }}
                          />
                        )}
                        <div className="min-w-0 text-center">
                          <p className="text-xs font-semibold text-white/70">{spotlightResult.home}</p>
                          {spotlightResult.homeScore !== null && spotlightResult.awayScore !== null && (
                            <p className="my-2 whitespace-nowrap text-3xl font-bold text-white sm:text-5xl">
                              {spotlightResult.homeScore}<span className="mx-2 text-red-500">:</span>{spotlightResult.awayScore}
                            </p>
                          )}
                          <p className="text-xs font-semibold text-white/70">{spotlightResult.away}</p>
                        </div>
                        {spotlightResult.awayBadge && (
                          <span
                            role="img"
                            aria-label={`${spotlightResult.away} logo`}
                            className="size-16 shrink-0 rounded-full bg-white bg-contain bg-center bg-no-repeat p-2 sm:size-20"
                            style={{ backgroundImage: `url("${spotlightResult.awayBadge}")` }}
                          />
                        )}
                      </div>
                    )}

                    <div>
                      <span className="mb-2 inline-flex bg-red-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">{t("landing.resultsFinished")}</span>
                      <h2 className="text-2xl font-bold uppercase leading-tight tracking-tight text-white sm:text-3xl">
                        {spotlightResult.event || spotlightResult.league}
                      </h2>
                    </div>
                  </div>
                </article>
              ) : (
                <div role={resultsError ? "alert" : "status"} className="card grid min-h-[300px] place-items-center p-8 text-center text-sm text-muted">
                  {resultsLoading ? t("landing.resultsLoading") : resultsError || t("landing.resultsEmpty")}
                </div>
              )}
            </div>
          </div>
        </section>

        <section id="results" className="border-y border-line bg-surface">
          <div className="container-page py-16 sm:py-20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">{t("landing.resultsEyebrow")}</p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{t("landing.resultsTitle")}</h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{t("landing.resultsSubtitle")}</p>
              </div>
              <a
                href="https://www.thesportsdb.com/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-xs font-semibold text-muted transition hover:text-white"
              >
                {t("landing.resultsSource")}<ArrowRight size={14} />
              </a>
            </div>

            {resultsLoading ? (
              <p role="status" className="mt-8 text-muted">{t("landing.resultsLoading")}</p>
            ) : resultsError ? (
              <p role="alert" className="mt-8 text-red-500">{resultsError}</p>
            ) : (
              <>
                {resultsIssues.length > 0 && (
                  <p role="status" className="mt-6 text-sm text-amber-400">
                    {t("landing.resultsPartialWarning")} ({resultsIssues.join(", ")})
                  </p>
                )}
                {sportsResults.length === 0 ? (
                  <p className="mt-8 text-sm text-muted">{t("landing.resultsEmpty")}</p>
                ) : (
                  <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {sportsResults.map((result, index) => {
                      const preview = result.summary.length > 220
                        ? `${result.summary.slice(0, 220).trimEnd()}…`
                        : result.summary;
                      const formattedDate = new Intl.DateTimeFormat(resultLocale, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(`${result.date}T12:00:00`));

                      const featuredResult = index === 0;
                      return (
                        <article
                          key={`${result.sport}-${result.id}`}
                          className={`card group relative isolate overflow-hidden border-line p-0 ${featuredResult ? "md:col-span-2" : ""}`}
                        >
                          <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#101014]">
                            {result.image ? (
                              <div
                                className="absolute inset-0 scale-100 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                                style={{ backgroundImage: `url("${result.image}")` }}
                              />
                            ) : (
                              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_36%,rgba(220,38,38,.3),transparent_48%),linear-gradient(135deg,#18181b,#09090b)]" />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/20" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/15 to-black/25" />
                            {!result.image && (
                              <span className="absolute right-6 top-8 text-6xl font-black uppercase tracking-tight text-white/[0.06] sm:text-8xl">
                                {result.sport}
                              </span>
                            )}
                          </div>
                          <div className={`relative z-10 flex min-h-[330px] flex-col justify-between gap-8 p-5 sm:p-7 ${featuredResult ? "md:min-h-[410px] md:p-9" : ""}`}>
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="bg-red-600 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">{result.sport}</span>
                                <span className="border border-white/20 bg-black/30 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/80">{t("landing.resultsFinished")}</span>
                              </div>
                              <time dateTime={result.date} className="shrink-0 pt-1 text-xs font-medium text-white/70">{formattedDate}</time>
                            </div>

                            <div className="max-w-3xl">
                              <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-red-400">{result.league}</p>
                              <h3 className={`mt-2 max-w-2xl font-bold uppercase leading-[1.05] tracking-tight text-white ${featuredResult ? "text-3xl sm:text-5xl" : "text-2xl sm:text-3xl"}`}>
                                {result.event || result.league}
                              </h3>
                              {result.home && result.away && result.homeScore !== null && result.awayScore !== null && (
                                <div className={`mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 ${featuredResult ? "max-w-2xl sm:gap-6" : ""}`}>
                                  <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                                    {result.homeBadge && (
                                      <span
                                        role="img"
                                        aria-label={`${result.home} logo`}
                                        className="size-9 shrink-0 rounded-full bg-white bg-contain bg-center bg-no-repeat p-1.5 sm:size-11"
                                        style={{ backgroundImage: `url("${result.homeBadge}")` }}
                                      />
                                    )}
                                    <span className={`min-w-0 text-sm leading-snug sm:text-base ${result.winner === "home" ? "font-bold text-white" : "text-white/65"}`}>{result.home}</span>
                                  </div>
                                  <strong className={`whitespace-nowrap font-bold text-white ${featuredResult ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl"}`}>{result.homeScore}<span className="mx-2 text-red-500">:</span>{result.awayScore}</strong>
                                  <div className="flex min-w-0 items-center justify-end gap-2 text-right sm:gap-3">
                                    <span className={`min-w-0 text-sm leading-snug sm:text-base ${result.winner === "away" ? "font-bold text-white" : "text-white/65"}`}>{result.away}</span>
                                    {result.awayBadge && (
                                      <span
                                        role="img"
                                        aria-label={`${result.away} logo`}
                                        className="size-9 shrink-0 rounded-full bg-white bg-contain bg-center bg-no-repeat p-1.5 sm:size-11"
                                        style={{ backgroundImage: `url("${result.awayBadge}")` }}
                                      />
                                    )}
                                  </div>
                                </div>
                              )}
                              {result.athletes.length > 0 && (
                                <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-3">
                                  {result.athletes.map((athlete) => (
                                    <div key={athlete.name} className="flex items-end gap-2 sm:gap-3">
                                      {athlete.image ? (
                                        <span
                                          role="img"
                                          aria-label={athlete.name}
                                          className={`w-16 shrink-0 bg-contain bg-bottom bg-no-repeat sm:w-24 ${featuredResult ? "h-24 sm:h-36" : "h-20 sm:h-28"}`}
                                          style={{ backgroundImage: `url("${athlete.image}")` }}
                                        />
                                      ) : (
                                        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-red-600/20 text-sm font-bold text-red-400">
                                          {athlete.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}
                                        </span>
                                      )}
                                      <div className="pb-2">
                                        <p className="max-w-40 text-sm font-bold uppercase leading-snug text-white sm:text-base">{athlete.name}</p>
                                        {athlete.result && (
                                          <p className={`mt-1 text-[10px] font-bold uppercase tracking-wider ${athlete.result.toUpperCase() === "WIN" ? "text-emerald-400" : "text-white/50"}`}>
                                            {athlete.result}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                              {result.summary && (
                                <div className="mt-4 max-w-2xl text-sm leading-6 text-white/75">
                                  <p className="whitespace-pre-line">{preview}</p>
                                  {result.summary.length > 220 && (
                                    <details className="mt-3">
                                      <summary className="cursor-pointer text-xs font-semibold text-red-400">{t("landing.resultsDetails")}</summary>
                                      <p className="mt-2 whitespace-pre-line">{result.summary}</p>
                                    </details>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
                {unavailableSports.length > 0 && (
                  <p className="mt-6 text-xs leading-5 text-muted">
                    {t("landing.resultsUnavailable")}: {unavailableSports.join(", ")}
                  </p>
                )}
              </>
            )}
          </div>
        </section>

        <section className="container-page py-24">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
            <div>
              <p className="eyebrow">{t("landing.introEyebrow")}</p>
              <h2 className="mt-4 max-w-xl text-4xl font-black tracking-tight sm:text-5xl">{t("landing.introTitle")}</h2>
            </div>
            <p className="max-w-xl text-lg leading-8 text-muted">{t("landing.introText")}</p>
          </div>
          <div className="mt-14">
            <p className="mb-5 text-sm font-bold uppercase tracking-wider">{t("landing.sports")}</p>
            <div className="flex flex-wrap gap-2">
              {SPORTS.map((sport) => (
                <span key={sport} className="border border-line bg-surface px-4 py-2 text-sm font-semibold uppercase tracking-wide">
                  {sport}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="border-y border-line bg-surface">
          <div className="container-page py-24">
            <p className="eyebrow">{t("landing.how")}</p>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {steps.map(({ icon: Icon, key }, index) => (
                <article className="card p-6 sm:p-8" key={key}>
                  <span className="text-xs font-black text-red-500">0{index + 1}</span>
                  <Icon className="mt-8 text-red-500" size={30} />
                  <h3 className="mt-5 text-xl font-bold">{t(`landing.${key}`)}</h3>
                  <p className="mt-3 leading-7 text-muted">{t(`landing.${key}d`)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="container-page py-24">
          <div className="grid gap-5 lg:grid-cols-2">
            {audiences.map(({ icon: Icon, title, items }) => (
              <article className="card border-t-2 border-t-red-600 p-7 sm:p-10" key={title}>
                <Icon size={32} className="text-red-500" />
                <h2 className="mt-6 text-3xl font-black">{t(`landing.${title}`)}</h2>
                <ul className="mt-7 space-y-4">
                  {items.map((item) => (
                    <li className="flex items-center gap-3" key={item}>
                      <span className="grid size-6 place-items-center bg-red-500/10">
                        <Check size={15} className="text-red-500" />
                      </span>
                      {t(`landing.${item}`)}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-line bg-surface">
          <div className="container-page py-24">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">{t("landing.featured")}</p>
                <h2 className="mt-3 max-w-xl text-3xl font-black sm:text-4xl">{t("landing.featuredSub")}</h2>
              </div>
              <Link href="/explore" className="flex items-center gap-1 text-sm font-bold uppercase tracking-wide text-red-500">
                {t("landing.secondary")}<ChevronRight size={17} />
              </Link>
            </div>
            {featuredLoading ? (
              <p role="status" className="mt-8 text-muted">{t("common.loading")}</p>
            ) : featuredError ? (
              <p role="alert" className="mt-8 text-red-500">{featuredError}</p>
            ) : featured.length === 0 ? (
              <p className="mt-8 text-muted">{t("explore.noAthletes")}</p>
            ) : (
              <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {featured.map((athlete) => <AthleteCard key={athlete.id} athlete={athlete} />)}
              </div>
            )}
          </div>
        </section>

        <section className="container-page py-24">
          <div className="relative isolate overflow-hidden bg-red-600 px-6 py-16 text-center text-white sm:px-12">
            <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-10 [background-image:linear-gradient(135deg,transparent_45%,#fff_45%,#fff_46%,transparent_46%)] [background-size:18px_18px]" />
            <h2 className="relative text-4xl font-black tracking-tight sm:text-5xl">{t("landing.cta")}</h2>
            <p className="relative mt-4 text-lg text-white/80">{t("landing.ctaSub")}</p>
            <Link href="/register" className="relative mt-8 inline-flex h-12 items-center gap-2 bg-black px-6 font-bold uppercase tracking-wide text-white transition hover:bg-zinc-900">
              {t("nav.register")}<ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>
      <footer className="border-t border-line bg-surface">
        <div className="container-page grid gap-10 py-12 sm:grid-cols-3">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted">{t("landing.footer")}</p>
          </div>
          <div>
            <h3 className="text-sm font-bold">{t("landing.product")}</h3>
            <div className="mt-4 flex flex-col gap-3 text-sm text-muted">
              <Link href="/explore">{t("nav.explore")}</Link>
              <Link href="/competitions">{t("nav.competitions")}</Link>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold">{t("landing.legal")}</h3>
            <div className="mt-4 flex gap-4 text-sm text-muted">
              <span>{t("landing.privacy")}</span>
              <span>{t("landing.terms")}</span>
            </div>
          </div>
        </div>
        <div className="border-t border-line py-5 text-center text-xs text-muted">© 2026 ATHLETIX. {t("landing.rights")}</div>
      </footer>
    </>
  );
}
