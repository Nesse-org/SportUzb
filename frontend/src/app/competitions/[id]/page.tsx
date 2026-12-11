"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { api, apiMessage } from "@/lib/api";

interface Competition {
  id: string;
  title: string;
  description: string | null;
  sport: string;
  date: string;
  endDate: string | null;
  country: string | null;
  city: string | null;
  address: string | null;
  ageMin: number | null;
  ageMax: number | null;
  weightCategories: string[];
  registrationDeadline: string;
  maxParticipants: number | null;
  participantsCount: number;
  status: string;
  organizer: { firstName: string; lastName: string; username: string };
  organization: { name: string } | null;
}

interface CurrentUser {
  role: string;
}

export default function CompetitionPage() {
  const params = useParams<{ id: string }>();
  const { t } = useApp();
  const [competition, setCompetition] = useState<Competition | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registrationError, setRegistrationError] = useState("");
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError("");

    Promise.all([
      api.get<{ competition: Competition }>(`/api/v1/competitions/${encodeURIComponent(params.id)}`, { signal: controller.signal }),
      api.get<{ user: CurrentUser }>("/api/v1/auth/me", { signal: controller.signal }).catch(() => null),
    ])
      .then(([competitionResponse, userResponse]) => {
        if (active) {
          setCompetition(competitionResponse.data.competition);
          setCurrentUser(userResponse?.data.user || null);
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
  }, [params.id, retry, t]);

  async function register() {
    if (!competition) return;
    setRegistering(true);
    setRegistrationError("");
    try {
      await api.post(`/api/v1/competitions/${competition.id}/registrations`, {});
      setRegistrationSuccess(true);
      setCompetition({ ...competition, participantsCount: competition.participantsCount + 1 });
    } catch (requestError) {
      setRegistrationError(apiMessage(requestError, t("common.error")));
    } finally {
      setRegistering(false);
    }
  }

  const canRegister = competition?.status === "open" && new Date(competition.registrationDeadline) >= new Date();

  return (
    <main className="min-h-screen">
      <header className="border-b border-line bg-surface">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/" className="font-black tracking-wide">ATHLETIX</Link>
          <Link href="/competitions" className="text-sm font-semibold text-lime-500">{t("nav.competitions")}</Link>
        </div>
      </header>
      <div className="container-page max-w-5xl py-8">
        {loading ? (
          <p role="status" className="py-12 text-center text-muted">{t("common.loading")}</p>
        ) : error || !competition ? (
          <div className="py-12 text-center">
            <p role="alert" className="text-red-500">{error || t("competitions.notFound")}</p>
            {error && <button onClick={() => setRetry((value) => value + 1)} className="btn-secondary mt-4">{t("common.retry")}</button>}
          </div>
        ) : (
          <article className="card overflow-hidden">
            <div className="flex min-h-44 items-end bg-[linear-gradient(135deg,#1a2e05,#26351e)] p-6">
              <span className="border border-lime-400/40 bg-lime-400/10 px-3 py-1 text-sm font-bold text-lime-300">{t(`sport.${competition.sport}`)}</span>
            </div>
            <div className="p-6 sm:p-8">
              <h1 className="text-3xl font-black">{competition.title}</h1>
              <p className="mt-2 text-muted">{competition.organization?.name || `${competition.organizer.firstName} ${competition.organizer.lastName}`}</p>
              {competition.description && <p className="mt-6 whitespace-pre-wrap leading-7 text-muted">{competition.description}</p>}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <p className="flex items-center gap-2"><CalendarDays size={18} className="text-lime-500" />{t("competitions.date")}: {new Date(competition.date).toLocaleDateString()}{competition.endDate ? ` – ${new Date(competition.endDate).toLocaleDateString()}` : ""}</p>
                <p className="flex items-center gap-2"><MapPin size={18} className="text-lime-500" />{[competition.address, competition.city, competition.country].filter(Boolean).join(", ") || "—"}</p>
                <p className="flex items-center gap-2"><Users size={18} className="text-lime-500" />{t("competitions.participants")}: {competition.participantsCount}{competition.maxParticipants ? ` / ${competition.maxParticipants}` : ""}</p>
                <p>{t("competitions.deadline")}: {new Date(competition.registrationDeadline).toLocaleDateString()}</p>
                {competition.ageMin !== null || competition.ageMax !== null
                  ? <p>{t("competitions.ageRange")}: {competition.ageMin ?? "—"}–{competition.ageMax ?? "—"}</p>
                  : null}
                {competition.weightCategories.length > 0 && <p>{t("profile.weightCategory")}: {competition.weightCategories.join(", ")}</p>}
              </div>

              {registrationError && <p role="alert" className="mt-6 text-red-500">{registrationError}</p>}
              {registrationSuccess && <p role="status" className="mt-6 text-lime-500">{t("competitions.registered")}</p>}
              {currentUser?.role === "athlete" && canRegister && !registrationSuccess && (
                <button disabled={registering} onClick={register} className="btn-primary mt-7 disabled:opacity-50">
                  {registering ? t("common.loading") : t("competitions.register")}
                </button>
              )}
              {!currentUser && canRegister && (
                <Link href="/login" className="btn-primary mt-7">{t("competitions.loginToRegister")}</Link>
              )}
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
