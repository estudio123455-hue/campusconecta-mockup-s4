"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  RotateCcw,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import EventCard from "@/components/EventCard";

const CATEGORIES_ES = [
  "Todos los eventos",
  "Tecnología",
  "Cultura",
  "Deportes",
  "Talleres",
  "Conferencias",
  "Networking",
];

const CATEGORIES_EN = [
  "All events",
  "Technology",
  "Culture",
  "Sports",
  "Workshops",
  "Conferences",
  "Networking",
];

export default function HomePage() {
  const { locale, t, events } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState(0);
  const [selectedDate, setSelectedDate] = useState("ALL");

  const categories = locale === "es" ? CATEGORIES_ES : CATEGORIES_EN;

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const title = (locale === "es" ? ev.titleEs : ev.titleEn).toLowerCase();
      const location = (
        locale === "es" ? ev.locationEs : ev.locationEn
      ).toLowerCase();
      const matchesQuery =
        title.includes(searchQuery.toLowerCase()) ||
        location.includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategoryIndex === 0 ||
        ev.categoryEs === CATEGORIES_ES[selectedCategoryIndex];

      const matchesDate =
        selectedDate === "ALL" || ev.dateLabelEs === selectedDate;

      return matchesQuery && matchesCategory && matchesDate;
    });
  }, [events, locale, searchQuery, selectedCategoryIndex, selectedDate]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategoryIndex(0);
    setSelectedDate("ALL");
  };

  return (
    <div className="pb-16">
      <section className="bg-[#1E3A8A] py-14 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider text-blue-100">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {t.heroBadge}
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t.heroTitle}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-blue-100 sm:text-base">
            {t.heroSubtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto -mt-7 max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-md sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="relative sm:w-48">
            <Calendar
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label={t.allDates}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="ALL">{t.allDates}</option>
              <option value="24 OCT">24 OCT</option>
              <option value="26 OCT">26 OCT</option>
              <option value="28 OCT">28 OCT</option>
              <option value="30 OCT">30 OCT</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {}}
            className="min-h-[44px] rounded-xl bg-[#1D4ED8] px-5 text-sm font-semibold text-white transition hover:bg-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {t.searchButton}
          </button>
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#1D4ED8]">
              {t.sectionEyebrow}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              {t.sectionTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t.sectionSubtitle}</p>
          </div>
          <p className="text-xs font-medium text-slate-600">
            <strong className="text-slate-900">{filteredEvents.length}</strong>{" "}
            {t.eventsAvailable}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat, idx) => {
              const active = selectedCategoryIndex === idx;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategoryIndex(idx)}
                  className={`min-h-[40px] rounded-full px-3.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                    active
                      ? "bg-[#1D4ED8] text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.resetFilters}</span>
          </button>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#1D4ED8] shadow-xs">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {t.ideaBannerTitle}
              </h3>
              <p className="text-xs text-slate-600">{t.ideaBannerSubtitle}</p>
            </div>
          </div>

          <Link
            href="/organizador/crear"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#1D4ED8] shadow-xs transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <span>{t.createEventCta}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
