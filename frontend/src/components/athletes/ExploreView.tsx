"use client";

import { useEffect, useState } from "react";
import { Filter, Search, SlidersHorizontal, Sparkles, UserRound } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { AthleteCard } from "@/components/athletes/AthleteCard";
import { api, apiMessage } from "@/lib/api";
import { EXPERIENCE_LEVELS, SPORTS } from "@/lib/constants";
import type { Athlete, FamousAthlete, Pagination } from "@/types";

const EMPTY_PAGINATION: Pagination = { page: 1, limit: 12, total: 0, pages: 1 };

function FamousAthleteCard({ athlete }: { athlete: FamousAthlete }) {
  const { t } = useApp();
  const sportKey = athlete.sport === "Soccer" ? "Football" : athlete.sport === "Fighting" ? "MMA" : athlete.sport;
  const translatedSport = t(`sport.${sportKey}`);
  const sportName = translatedSport === `sport.${sportKey}` ? athlete.sport : translatedSport;

  return (
    <article className="card group overflow-hidden transition hover:-translate-y-0.5 hover:border-red-400/50">
      <div className="relative grid h-52 place-items-end overflow-hidden bg-[radial-gradient(ellipse_at_55%_20%,rgba(220,38,38,.22),transparent_58%),linear-gradient(145deg,#18181b,#09090b)]">
        {athlete.image ? (
          <div
            role="img"
            aria-label={athlete.name}
            className="absolute inset-0 bg-contain bg-bottom bg-no-repeat transition-transform duration-500 group-hover:scale-105"
            style={{ backgroundImage: `url("${athlete.image}")` }}
          />
        ) : (
          <div className="relative mb-5 grid size-20 place-items-center rounded-full bg-red-600/20 text-2xl font-bold text-red-400">
            {athlete.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}
          </div>
        )}
        <span className="absolute left-3 top-3 bg-black/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-red-400">
          {sportName}
        </span>
      </div>
      <div className="p-5">
        <h2 className="truncate text-lg font-bold">{athlete.name}</h2>
        {athlete.position && <p className="mt-1 text-sm text-muted">{athlete.position}</p>}
        <div className="mt-4 space-y-2 border-t border-line pt-3 text-xs text-muted">
          {athlete.team && <p><span className="font-semibold text-ink">{t("explore.team")}:</span> {athlete.team}</p>}
          {athlete.country && <p><span className="font-semibold text-ink">{t("explore.country")}:</span> {athlete.country}</p>}
        </div>
      </div>
    </article>
  );
}

export function ExploreView() {
  const { t } = useApp();
  const [mode, setMode] = useState<"community" | "famous">("famous");
  const [q, setQ] = useState("");
  const [sport, setSport] = useState("");
  const [ageMin, setAgeMin] = useState("");
  const [ageMax, setAgeMax] = useState("");
  const [weightCategory, setWeightCategory] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState<"recent" | "name" | "youngest">("recent");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [famousAthletes, setFamousAthletes] = useState<FamousAthlete[]>([]);
  const [famousLoading, setFamousLoading] = useState(false);
  const [famousError, setFamousError] = useState("");
  const [featuredPartial, setFeaturedPartial] = useState(false);

  useEffect(() => {
    if (mode !== "community") {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function fetchAthletes() {
      setLoading(true);
      setError("");
      try {
        const res = await api.get<{ items: Athlete[]; pagination: Pagination }>("/api/v1/athletes", {
          params: {
            q: q.trim() || undefined,
            sport: sport || undefined,
            ageMin: ageMin || undefined,
            ageMax: ageMax || undefined,
            weightCategory: weightCategory.trim() || undefined,
            experienceLevel: experienceLevel || undefined,
            location: location.trim() || undefined,
            sort,
            page,
            limit: EMPTY_PAGINATION.limit,
          },
          signal: controller.signal,
        });
        if (active) {
          setAthletes(res.data.items);
          setPagination(res.data.pagination);
        }
      } catch (requestError) {
        if (active && !controller.signal.aborted) {
          setError(apiMessage(requestError, t("common.error")));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchAthletes();
    return () => {
      active = false;
      controller.abort();
    };
  }, [mode, q, sport, ageMin, ageMax, weightCategory, experienceLevel, location, sort, page, retry, t]);

  useEffect(() => {
    if (mode !== "famous") return;
    const query = q.trim();
    if (query.length === 1) {
      setFamousAthletes([]);
      setFamousError("");
      setFamousLoading(false);
      return;
    }

    const controller = new AbortController();
    let active = true;
    setFamousLoading(true);
    setFamousError("");
    setFeaturedPartial(false);

    const timeout = window.setTimeout(async () => {
      try {
        const featured = query.length === 0;
        const response = await api.get<{ athletes: FamousAthlete[]; partial?: boolean }>(
          featured ? "/api/v1/sports/players/featured" : "/api/v1/sports/players",
          {
          params: { q: featured ? undefined : query, sport: sport || undefined },
          signal: controller.signal,
          },
        );
        if (active) {
          setFamousAthletes(response.data.athletes);
          setFeaturedPartial(response.data.partial ?? false);
        }
      } catch (requestError) {
        if (active && !controller.signal.aborted) {
          setFamousError(apiMessage(requestError, t("explore.famousError")));
        }
      } finally {
        if (active) setFamousLoading(false);
      }
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [mode, q, sport, retry, t]);

  function clearFilters() {
    setQ("");
    setSport("");
    setAgeMin("");
    setAgeMax("");
    setWeightCategory("");
    setExperienceLevel("");
    setLocation("");
    setSort("recent");
    setPage(1);
  }

  function updateFilter(update: () => void) {
    setPage(1);
    update();
  }

  return (
    <div className="mx-auto max-w-7xl">
      <p className="eyebrow">{t("nav.explore")}</p>
      <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t("explore.title")}</h1>
      <p className="mt-2 text-muted">{t("explore.subtitle")}</p>

      <div className="mt-8 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={mode === "community"}
          onClick={() => setMode("community")}
          className={mode === "community" ? "btn-primary" : "btn-secondary"}
        >
          <UserRound size={16} />{t("explore.communityTab")}
        </button>
        <button
          type="button"
          aria-pressed={mode === "famous"}
          onClick={() => setMode("famous")}
          className={mode === "famous" ? "btn-primary" : "btn-secondary"}
        >
          <Sparkles size={16} />{t("explore.famousTab")}
        </button>
      </div>

      <div className="mt-4 flex gap-2">
        <label className="relative flex-1">
          <Search className="absolute left-3 top-3 text-muted" size={18} />
          <input
            value={q}
            onChange={(event) => updateFilter(() => setQ(event.target.value))}
            className="input pl-10"
            maxLength={80}
            placeholder={mode === "famous" ? t("explore.famousPlaceholder") : t("explore.placeholder")}
          />
        </label>
        <button type="button" onClick={() => setFiltersOpen(!filtersOpen)} className="btn-secondary lg:hidden">
          <SlidersHorizontal size={18} />
          <span className="hidden sm:inline">{t("explore.filters")}</span>
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[250px_1fr]">
        <aside className={`card h-fit p-5 ${filtersOpen ? "block" : "hidden"} lg:block`}>
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold">
              <Filter size={18} />{t("explore.filters")}
            </h2>
            <button type="button" onClick={clearFilters} className="text-sm text-red-500">
              {t("common.clear")}
            </button>
          </div>
          <div className="mt-5 space-y-5">
            <label>
              <span className="label">{t("explore.sport")}</span>
              <select value={sport} onChange={(event) => updateFilter(() => setSport(event.target.value))} className="input">
                <option value="">{t("common.all")}</option>
                {SPORTS.map((item) => <option key={item} value={item}>{t(`sport.${item}`)}</option>)}
              </select>
            </label>
            {mode === "community" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <label>
                    <span className="label">{t("explore.minAge")}</span>
                    <input type="number" min="0" max="120" value={ageMin} onChange={(event) => updateFilter(() => setAgeMin(event.target.value))} className="input" />
                  </label>
                  <label>
                    <span className="label">{t("explore.maxAge")}</span>
                    <input type="number" min="0" max="120" value={ageMax} onChange={(event) => updateFilter(() => setAgeMax(event.target.value))} className="input" />
                  </label>
                </div>
                <label>
                  <span className="label">{t("explore.weightCategory")}</span>
                  <input value={weightCategory} onChange={(event) => updateFilter(() => setWeightCategory(event.target.value))} className="input" />
                </label>
                <label>
                  <span className="label">{t("explore.experience")}</span>
                  <select value={experienceLevel} onChange={(event) => updateFilter(() => setExperienceLevel(event.target.value))} className="input">
                    <option value="">{t("common.all")}</option>
                    {EXPERIENCE_LEVELS.map((item) => <option key={item} value={item}>{t(`explore.level.${item}`)}</option>)}
                  </select>
                </label>
                <label>
                  <span className="label">{t("explore.location")}</span>
                  <input value={location} onChange={(event) => updateFilter(() => setLocation(event.target.value))} className="input" />
                </label>
                <label>
                  <span className="label">{t("explore.sort")}</span>
                  <select value={sort} onChange={(event) => updateFilter(() => setSort(event.target.value as typeof sort))} className="input">
                    <option value="recent">{t("explore.recent")}</option>
                    <option value="name">{t("explore.name")}</option>
                    <option value="youngest">{t("explore.youngest")}</option>
                  </select>
                </label>
              </>
            )}
          </div>
        </aside>

        <main className="space-y-5">
          {mode === "community" ? (
            <>
              {error && (
                <div role="alert" className="card flex flex-wrap items-center justify-between gap-3 p-5 text-red-500">
                  <p>{error}</p>
                  <button onClick={() => setRetry((value) => value + 1)} className="btn-secondary">{t("common.retry")}</button>
                </div>
              )}
              {loading ? (
                <p role="status" className="py-8 text-muted">{t("common.loading")}</p>
              ) : !error && athletes.length === 0 ? (
                <p className="card p-6 text-muted">{t("explore.noAthletes")}</p>
              ) : !error ? (
                <>
                  <p className="text-sm text-muted">{pagination.total} {t("explore.results")}</p>
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {athletes.map((athlete) => <AthleteCard key={athlete.id} athlete={athlete} />)}
                  </div>
                  {pagination.pages > 1 && (
                    <div className="flex items-center justify-center gap-4 pt-3">
                      <button disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)} className="btn-secondary disabled:opacity-50">
                        {t("common.previous")}
                      </button>
                      <span className="text-sm text-muted">{page} / {pagination.pages}</span>
                      <button disabled={page >= pagination.pages || loading} onClick={() => setPage((value) => value + 1)} className="btn-secondary disabled:opacity-50">
                        {t("common.next")}
                      </button>
                    </div>
                  )}
                </>
              ) : null}
            </>
          ) : (
            <>
              {q.trim().length === 0 && famousAthletes.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold">{t("explore.featuredTitle")}</h2>
                  <p className="mt-1 text-sm text-muted">{t("explore.featuredSubtitle")}</p>
                </div>
              )}
              {q.trim().length === 1 && !famousLoading && (
                <p className="card p-6 text-muted">{t("explore.famousMinimum")}</p>
              )}
              {famousError && (
                <div role="alert" className="card flex flex-wrap items-center justify-between gap-3 p-5 text-red-500">
                  <p>{famousError}</p>
                  <button onClick={() => setRetry((value) => value + 1)} className="btn-secondary">{t("common.retry")}</button>
                </div>
              )}
              {famousLoading ? (
                <p role="status" className="py-8 text-muted">{t("common.loading")}</p>
              ) : !famousError && q.trim().length === 0 && famousAthletes.length === 0 ? (
                <p className="card p-6 text-muted">{t("explore.featuredEmpty")}</p>
              ) : !famousError && q.trim().length >= 2 && famousAthletes.length === 0 ? (
                <p className="card p-6 text-muted">{t("explore.famousEmpty")}</p>
              ) : !famousError && famousAthletes.length > 0 ? (
                <>
                  {featuredPartial && <p role="status" className="text-sm text-amber-400">{t("explore.featuredPartial")}</p>}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted">{famousAthletes.length} {t("explore.famousResults")}</p>
                    <a href="https://www.thesportsdb.com/" target="_blank" rel="noreferrer" className="text-xs text-muted hover:text-red-500">
                      {t("explore.famousSource")}
                    </a>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {famousAthletes.map((athlete) => <FamousAthleteCard key={athlete.id} athlete={athlete} />)}
                  </div>
                </>
              ) : null}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
