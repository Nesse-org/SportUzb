"use client";

import { useEffect, useState } from "react";
import { Filter, Search, SlidersHorizontal } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { AthleteCard } from "@/components/athletes/AthleteCard";
import { api, apiMessage } from "@/lib/api";
import { EXPERIENCE_LEVELS, SPORTS } from "@/lib/constants";
import type { Athlete, Pagination } from "@/types";

const EMPTY_PAGINATION: Pagination = { page: 1, limit: 12, total: 0, pages: 1 };

export function ExploreView() {
  const { t } = useApp();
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

  useEffect(() => {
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
  }, [q, sport, ageMin, ageMax, weightCategory, experienceLevel, location, sort, page, retry, t]);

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

      <div className="mt-8 flex gap-2">
        <label className="relative flex-1">
          <Search className="absolute left-3 top-3 text-muted" size={18} />
          <input
            value={q}
            onChange={(event) => updateFilter(() => setQ(event.target.value))}
            className="input pl-10"
            placeholder={t("explore.placeholder")}
          />
        </label>
        <button onClick={() => setFiltersOpen(!filtersOpen)} className="btn-secondary lg:hidden">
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
            <button type="button" onClick={clearFilters} className="text-sm text-lime-500">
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
          </div>
        </aside>

        <main className="space-y-5">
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
        </main>
      </div>
    </div>
  );
}
