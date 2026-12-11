"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { api, apiMessage } from "@/lib/api";
import { SPORTS } from "@/lib/constants";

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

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

  function changeSport(value: string) {
    setPage(1);
    setSport(value);
  }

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
      {loading ? (
        <p role="status" className="py-8 text-muted">{t("common.loading")}</p>
      ) : !error && competitions.length === 0 ? (
        <p className="card mt-6 p-6 text-muted">{t("competitions.empty")}</p>
      ) : !error ? (
        <>
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {competitions.map((competition) => (
              <article key={competition.id} className="card overflow-hidden">
                <div className="flex h-32 items-end bg-[linear-gradient(135deg,#1a2e05,#26351e)] p-5">
                  <span className="border border-lime-400/40 bg-lime-400/10 px-2 py-1 text-xs font-bold text-lime-300">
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
      ) : null}
    </div>
  );
}
