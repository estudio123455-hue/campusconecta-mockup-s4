"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Heart, MapPin } from "lucide-react";
import { CampusEvent } from "@/data/events";
import { useApp } from "@/context/AppContext";

export default function EventCard({ event }: { event: CampusEvent }) {
  const { locale, t, favorites, toggleFavorite } = useApp();
  const isFav = favorites.includes(event.id);

  const category = locale === "es" ? event.categoryEs : event.categoryEn;
  const dateLabel = locale === "es" ? event.dateLabelEs : event.dateLabelEn;
  const title = locale === "es" ? event.titleEs : event.titleEn;
  const location = locale === "es" ? event.locationEs : event.locationEn;
  const priceLabel = locale === "es" ? event.priceLabelEs : event.priceLabelEn;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div
        className="relative flex h-36 items-center justify-center p-4"
        style={{ backgroundColor: `${event.accentColor}14` }}
      >
        <span className="absolute left-3 top-3 rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs">
          {category}
        </span>
        <button
          type="button"
          onClick={() => toggleFavorite(event.id)}
          aria-label={isFav ? "Quitar de favoritos" : "Guardar en favoritos"}
          className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 shadow-xs transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          <Heart
            className={`h-4 w-4 ${isFav ? "fill-rose-500 text-rose-500" : ""}`}
            aria-hidden="true"
          />
        </button>
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold text-white"
          style={{ backgroundColor: event.accentColor }}
          aria-hidden="true"
        >
          {category.slice(0, 2).toUpperCase()}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#1D4ED8]">
            {dateLabel} ·{" "}
            <span className="font-medium text-slate-500">
              {event.timeRange}
            </span>
          </p>
          <h3 className="mt-1.5 text-base font-bold text-slate-900">{title}</h3>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
            <MapPin
              className="h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
            <span>{location}</span>
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            {priceLabel}
          </span>
          <Link
            href={`/eventos/${event.id}`}
            className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <span>{t.viewEvent}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
