"use client";

import React from "react";
import Link from "next/link";
import { Calendar, Heart, QrCode } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function MySchedulePage() {
  const { locale, t, events, registeredIds, favorites } = useApp();

  const registeredEvents = events.filter((ev) => registeredIds.includes(ev.id));
  const savedEvents = events.filter((ev) => favorites.includes(ev.id));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        {t.mySchedule}
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        {locale === "es"
          ? "Revisa tus inscripciones confirmadas y los eventos que guardaste."
          : "Review your confirmed registrations and saved events."}
      </p>

      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Calendar className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
          <span>
            {locale === "es" ? "Eventos inscritos" : "Registered events"} (
            {registeredEvents.length})
          </span>
        </h2>

        {registeredEvents.length === 0 ? (
          <p className="mt-3 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            {locale === "es"
              ? "Aún no estás inscrito en ningún evento."
              : "You are not registered for any event yet."}
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {registeredEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div>
                  <p className="text-xs font-bold text-[#1D4ED8]">
                    {locale === "es" ? ev.dateLabelEs : ev.dateLabelEn} ·{" "}
                    {ev.timeRange}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-900">
                    {locale === "es" ? ev.titleEs : ev.titleEn}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    {locale === "es" ? ev.locationEs : ev.locationEn}
                  </p>
                </div>
                <Link
                  href={`/pase/${ev.id}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-50 px-3 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-100"
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  <span>QR</span>
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Heart className="h-5 w-5 text-rose-500" aria-hidden="true" />
          <span>
            {locale === "es" ? "Guardados en favoritos" : "Saved favorites"} (
            {savedEvents.length})
          </span>
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {savedEvents.map((ev) => (
            <Link
              key={ev.id}
              href={`/eventos/${ev.id}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#1D4ED8]"
            >
              <p className="text-xs font-bold text-slate-500">
                {locale === "es" ? ev.dateLabelEs : ev.dateLabelEn} ·{" "}
                {locale === "es" ? ev.categoryEs : ev.categoryEn}
              </p>
              <h3 className="mt-1 text-base font-bold text-slate-900">
                {locale === "es" ? ev.titleEs : ev.titleEn}
              </h3>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
