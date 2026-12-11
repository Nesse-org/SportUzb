"use client";
import Link from "next/link";
import { BadgeCheck, MapPin, Star } from "lucide-react";
import type { Athlete } from "@/types";
import { useApp } from "@/components/providers/AppProviders";
export function AthleteCard({ athlete }: { athlete: Athlete }) {
  const { t } = useApp();
  return (
    <article className="card group p-5 transition hover:-translate-y-0.5 hover:border-lime-400/50 hover:shadow-glow">
      <div className="flex items-start gap-4">
        <div className="grid size-14 shrink-0 place-items-center bg-lime-400/10 font-bold text-lime-500">{athlete.initials}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-bold">{athlete.name}</h3>
            {athlete.verified && <BadgeCheck size={16} className="text-lime-500" aria-label={t("profile.verified")} />}
          </div>
          <p className="text-sm text-muted">@{athlete.username}</p>
        </div>
        {athlete.rating !== undefined && (
          <span className="flex items-center gap-1 text-xs font-semibold">
            <Star size={14} className="fill-lime-400 text-lime-400" />{athlete.rating}
          </span>
        )}
      </div>
      <div className="mt-5 flex items-center justify-between gap-3 border-y border-line py-3 text-sm">
        <span className="font-semibold">{t(`sport.${athlete.sport}`)}</span>
        {athlete.location && <span className="flex items-center gap-1 text-right text-muted"><MapPin size={14} />{athlete.location}</span>}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>{athlete.age != null ? `${athlete.age} ${t("profile.yearsOld")}` : ""}{athlete.weightCategory ? ` · ${athlete.weightCategory}` : athlete.weight ? ` · ${athlete.weight} kg` : ""}</span>
        <span>{athlete.experience || athlete.experienceLevel || ""}</span>
      </div>
      <Link href={`/athletes/${athlete.id}`} className="btn-secondary mt-5 w-full">{t("common.view")}</Link>
    </article>
  );
}
