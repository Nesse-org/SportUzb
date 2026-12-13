"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { api, apiMessage } from "@/lib/api";
import { SPORTS } from "@/lib/constants";
import type { SportsFixture, SportsResult } from "@/types";

interface CompetitionItem {
  id: string;
  title: string;
  sport: string;
  date: string;
  country: string | null;
  city: string | null;
  participantsCount: number;
  maxParticipants: number | null;
  status: string;
}

interface Pagination {
  page: number;
  pages: number;
}

export function CompetitionsView() {
  const { t } = useApp();
  const [sport, setSport] = useState("");
  const [status, setStatus] = useState<"upcoming" | "completed">("upcoming");
  const [page, setPage] = useState(1);
  const [competitions, setCompetitions] = useState<CompetitionItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pages: 1 });
  const [sportsResults, setSportsResults] = useState<SportsResult[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<SportsFixture[]>([]);
  const [upcomingIssues, setUpcomingIssues] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [sportsLoading, setSportsLoading] = useState(false);
  const [sportsError, setSportsError] = useState("");
  const [sportsRetry, setSportsRetry] = useState(0);
  const [upcomingLoading, setUpcomingLoading] = useState(false);
  const [upcomingError, setUpcomingError] = useState("");
  const [upcomingRetry, setUpcomingRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function fetchCompetitions() {
      setLoading(true);
      setError("");
      try {
        const res = await api.get<{ items: CompetitionItem[]; pagination: Pagination }>("/api/v1/competitions", {
          params: { sport: sport || undefined, status: status === "upcoming" ? "open" : "completed", page, limit: 12 },
          signal: controller.signal,
        });
        if (active) {
          setCompetitions(res.data.items);
          setPagination(res.data.pagination);
        }
      } catch (requestError) {
        if (active && !controller.signal.aborted) setError(apiMessage(requestError, t("common.error")));
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchCompetitions();
    return () => {
      active = false;
      controller.abort();
    };
  }, [sport, status, page, retry, t]);

  useEffect(() => {
    if (status !== "completed") {
      setSportsResults([]);
      setSportsError("");
      setSportsLoading(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function fetchCompletedResults() {
      setSportsLoading(true);
      setSportsError("");
      try {
        const response = await api.get<{ results: SportsResult[] }>("/api/v1/sports/results", {
          signal: controller.signal,
        });
        if (active) setSportsResults(response.data.results);
      } catch (requestError) {
        if (active && !controller.signal.aborted) {
          setSportsError(apiMessage(requestError, t("competitions.resultsError")));
        }
      } finally {
        if (active) setSportsLoading(false);
      }
    }

    fetchCompletedResults();
    return () => {
      active = false;
      controller.abort();
    };
  }, [status, sportsRetry, t]);

  useEffect(() => {
    if (status !== "upcoming") {
      setUpcomingEvents([]);
      setUpcomingIssues([]);
      setUpcomingError("");
      setUpcomingLoading(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function fetchUpcomingEvents() {
      setUpcomingLoading(true);
      setUpcomingError("");
      try {
        const response = await api.get<{ events: SportsFixture[]; issues: string[] }>("/api/v1/sports/upcoming", {
          signal: controller.signal,
        });
        if (active) {
          setUpcomingEvents(response.data.events);
          setUpcomingIssues(response.data.issues);
        }
      } catch (requestError) {
        if (active && !controller.signal.aborted) {
          setUpcomingError(apiMessage(requestError, t("competitions.upcomingError")));
        }
      } finally {
        if (active) setUpcomingLoading(false);
      }
    }

    fetchUpcomingEvents();
    return () => {
      active = false;
      controller.abort();
    };
  }, [status, upcomingRetry, t]);

  function changeSport(value: string) {
    setPage(1);
    setSport(value);
  }

  const visibleSportsResults = sportsResults.filter((result) => !sport || result.sport === sport);
  const visibleUpcomingEvents = upcomingEvents.filter((event) => !sport || event.sport === sport);

  return (
    <div className="mx-auto max-w-7xl">
      <p className="eyebrow">{t("nav.competitions")}</p>
      <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t("competitions.title")}</h1>
      <p className="mt-2 text-muted">{t("competitions.subtitle")}</p>
      <div className="mt-8 flex flex-col justify-between gap-3 border-b border-line pb-4 sm:flex-row">
        <div className="flex gap-2">
          <button onClick={() => { setStatus("upcoming"); setPage(1); }} className={status === "upcoming" ? "btn-primary h-10" : "btn-secondary h-10"}>
            {t("competitions.upcoming")}
          </button>
          <button onClick={() => { setStatus("completed"); setPage(1); }} className={status === "completed" ? "btn-primary h-10" : "btn-secondary h-10"}>
            {t("competitions.completed")}
          </button>
        </div>
        <select className="input w-full sm:w-56" value={sport} onChange={(event) => changeSport(event.target.value)}>
          <option value="">{t("common.all")}</option>
          {SPORTS.map((item) => <option key={item} value={item}>{t(`sport.${item}`)}</option>)}
        </select>
      </div>
      {error && <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 text-red-500"><span>{error}</span><button onClick={() => setRetry((value) => value + 1)} className="btn-secondary">{t("common.retry")}</button></div>}
      {status === "completed" && sportsError && (
        <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 text-red-500">
          <span>{sportsError}</span>
          <button onClick={() => setSportsRetry((value) => value + 1)} className="btn-secondary">{t("common.retry")}</button>
        </div>
      )}
      {loading ? (
        <p role="status" className="py-8 text-muted">{t("common.loading")}</p>
      ) : (
        <>
          {competitions.length > 0 && (
            <>
              {status === "completed" && <h2 className="mt-6 text-xl font-bold">{t("competitions.communityResults")}</h2>}
              <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {competitions.map((competition) => (
                  <article key={competition.id} className="card overflow-hidden">
                    <div className="flex h-32 items-end bg-[linear-gradient(135deg,#1a2e05,#26351e)] p-5">
                      <span className="border border-red-400/40 bg-red-400/10 px-2 py-1 text-xs font-bold text-red-300">
                        {t(`sport.${competition.sport}`)}
                      </span>
                    </div>
                    <div className="p-5">
                      <h2 className="text-xl font-bold">{competition.title}</h2>
                      <div className="mt-4 space-y-2 text-sm text-muted">
                        <p className="flex gap-2"><CalendarDays size={17} />{new Date(competition.date).toLocaleDateString()}</p>
                        <p className="flex gap-2"><MapPin size={17} />{[competition.city, competition.country].filter(Boolean).join(", ") || "—"}</p>
                        <p className="flex gap-2"><Users size={17} />{t("competitions.participants")}: {competition.participantsCount}{competition.maxParticipants ? ` / ${competition.maxParticipants}` : ""}</p>
                      </div>
                      <Link href={`/competitions/${competition.id}`} className="btn-secondary mt-5 w-full">{t("common.view")}</Link>
                    </div>
                  </article>
                ))}
              </div>
              {pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-4 pt-6">
                  <button disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)} className="btn-secondary disabled:opacity-50">{t("common.previous")}</button>
                  <span className="text-sm text-muted">{page} / {pagination.pages}</span>
                  <button disabled={page >= pagination.pages || loading} onClick={() => setPage((value) => value + 1)} className="btn-secondary disabled:opacity-50">{t("common.next")}</button>
                </div>
              )}
            </>
          )}

          {status === "upcoming" && (
            <section className="mt-10">
              <div className="mb-5">
                <h2 className="text-xl font-bold">{t("competitions.upcomingEvents")}</h2>
                <p className="mt-1 text-sm text-muted">{t("competitions.upcomingEventsSubtitle")}</p>
              </div>
              {upcomingError && (
                <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 text-red-500">
                  <span>{upcomingError}</span>
                  <button onClick={() => setUpcomingRetry((value) => value + 1)} className="btn-secondary">{t("common.retry")}</button>
                </div>
              )}
              {upcomingIssues.length > 0 && (
                <p role="status" className="mb-5 text-sm text-amber-400">
                  {t("competitions.upcomingPartial")} ({upcomingIssues.join(", ")})
                </p>
              )}
              {upcomingLoading ? (
                <p role="status" className="py-6 text-muted">{t("common.loading")}</p>
              ) : visibleUpcomingEvents.length > 0 ? (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {visibleUpcomingEvents.map((event) => {
                    const location = [event.venue, event.city, event.country].filter(Boolean).join(", ");
                    return (
                      <article key={`${event.sport}-${event.id}`} className="card group relative isolate min-h-72 overflow-hidden p-0">
                        <div aria-hidden="true" className="absolute inset-0 bg-[#101014]">
                          {event.image ? (
                            <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url("${event.image}")` }} />
                          ) : (
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_36%,rgba(220,38,38,.3),transparent_48%),linear-gradient(135deg,#18181b,#09090b)]" />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/20" />
                        </div>
                        <div className="relative flex min-h-72 flex-col justify-between p-5">
                          <div className="flex items-center justify-between gap-3">
                            <span className="bg-red-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">{t(`sport.${event.sport}`)}</span>
                            <time dateTime={`${event.date}${event.time ? `T${event.time}` : ""}`} className="text-xs text-white/75">
                              {new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${event.date}T12:00:00`))}
                              {event.time && <span className="ml-2 font-semibold text-white">{event.time}</span>}
                            </time>
                          </div>
                          <div className="mt-8">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-red-400">{event.league}</p>
                            <h3 className="mt-1 text-lg font-bold text-white">{event.event || event.league}</h3>
                            {event.home && event.away && (
                              <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 text-sm text-white">
                                <div className="flex min-w-0 items-center gap-2">
                                  {event.homeBadge && <span role="img" aria-label={`${event.home} logo`} className="size-8 shrink-0 rounded-full bg-white bg-contain bg-center bg-no-repeat p-1" style={{ backgroundImage: `url("${event.homeBadge}")` }} />}
                                  <span className="truncate font-semibold">{event.home}</span>
                                </div>
                                <span className="text-xs font-bold uppercase tracking-wider text-white/50">VS</span>
                                <div className="flex min-w-0 items-center justify-end gap-2 text-right">
                                  <span className="truncate font-semibold">{event.away}</span>
                                  {event.awayBadge && <span role="img" aria-label={`${event.away} logo`} className="size-8 shrink-0 rounded-full bg-white bg-contain bg-center bg-no-repeat p-1" style={{ backgroundImage: `url("${event.awayBadge}")` }} />}
                                </div>
                              </div>
                            )}
                            {location && (
                              <p className="mt-4 flex items-center gap-2 text-xs text-white/70">
                                <MapPin size={15} />{location}
                              </p>
                            )}
                          </div>
                          <p className="mt-5 text-[10px] font-semibold uppercase tracking-wider text-white/50">{t("competitions.upcomingSource")}</p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : !upcomingError && upcomingIssues.length === 0 ? (
                <p className="card p-6 text-muted">{t("competitions.upcomingEmpty")}</p>
              ) : null}
            </section>
          )}

          {status === "completed" && (
            <section className="mt-10">
              <div className="mb-5">
                <h2 className="text-xl font-bold">{t("competitions.sportsResults")}</h2>
                <p className="mt-1 text-sm text-muted">{t("competitions.sportsResultsSubtitle")}</p>
              </div>
              {sportsLoading ? (
                <p role="status" className="py-6 text-muted">{t("common.loading")}</p>
              ) : visibleSportsResults.length > 0 ? (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {visibleSportsResults.map((result) => (
                    <article key={`${result.sport}-${result.id}`} className="card group relative isolate min-h-64 overflow-hidden p-0">
                      <div aria-hidden="true" className="absolute inset-0 bg-[#101014]">
                        {result.image ? (
                          <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url("${result.image}")` }} />
                        ) : (
                          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_36%,rgba(220,38,38,.3),transparent_48%),linear-gradient(135deg,#18181b,#09090b)]" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/20" />
                      </div>
                      <div className="relative flex min-h-64 flex-col justify-between p-5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="bg-red-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">{t(`sport.${result.sport}`)}</span>
                          <time dateTime={result.date} className="text-xs text-white/70">
                            {new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${result.date}T12:00:00`))}
                          </time>
                        </div>
                        <div className="mt-8">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-red-400">{result.league}</p>
                          <h3 className="mt-1 text-lg font-bold text-white">{result.event || result.league}</h3>
                          {result.home && result.away && result.homeScore !== null && result.awayScore !== null ? (
                            <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 text-sm text-white">
                              <div className={`flex min-w-0 items-center gap-2 ${result.winner === "home" ? "font-bold" : "text-white/70"}`}>
                                {result.homeBadge && <span role="img" aria-label={`${result.home} logo`} className="size-7 shrink-0 rounded-full bg-white bg-contain bg-center bg-no-repeat p-1" style={{ backgroundImage: `url("${result.homeBadge}")` }} />}
                                <span className="truncate">{result.home}</span>
                              </div>
                              <strong className="whitespace-nowrap text-xl">{result.homeScore}<span className="mx-1 text-red-500">:</span>{result.awayScore}</strong>
                              <div className={`flex min-w-0 items-center justify-end gap-2 text-right ${result.winner === "away" ? "font-bold" : "text-white/70"}`}>
                                <span className="truncate">{result.away}</span>
                                {result.awayBadge && <span role="img" aria-label={`${result.away} logo`} className="size-7 shrink-0 rounded-full bg-white bg-contain bg-center bg-no-repeat p-1" style={{ backgroundImage: `url("${result.awayBadge}")` }} />}
                              </div>
                            </div>
                          ) : result.athletes.length > 0 ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {result.athletes.map((athlete) => <span key={athlete.name} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">{athlete.name}{athlete.result ? ` · ${athlete.result}` : ""}</span>)}
                            </div>
                          ) : null}
                          {result.summary && <p className="mt-3 line-clamp-3 text-xs leading-5 text-white/70">{result.summary}</p>}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : !sportsError ? (
                <p className="card p-6 text-muted">{t("competitions.resultsEmpty")}</p>
              ) : null}
            </section>
          )}

        </>
      )}
    </div>
  );
}
