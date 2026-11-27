"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, PlusCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function CreateEventPage() {
  const router = useRouter();
  const { locale, addEvent, currentUser } = useApp();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Tecnología");
  const [dateLabel, setDateLabel] = useState("02 NOV");
  const [timeRange, setTimeRange] = useState("14:00 - 16:00");
  const [location, setLocation] = useState("Auditorio Central");
  const [spotsTotal, setSpotsTotal] = useState(80);
  const [summary, setSummary] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!currentUser) {
      setErrorMsg(
        locale === "es"
          ? "Debes iniciar sesión o registrarte antes de publicar un evento."
          : "You must sign in or register before publishing an event."
      );
      return;
    }

    if (!title.trim()) {
      setErrorMsg(
        locale === "es"
          ? "El título del evento es obligatorio."
          : "The event title is required."
      );
      return;
    }

    setSubmitting(true);
    const result = await addEvent({
      categoryEs: category,
      categoryEn: category,
      dateLabelEs: dateLabel,
      dateLabelEn: dateLabel,
      timeRange,
      locationEs: location,
      locationEn: location,
      titleEs: title.trim(),
      titleEn: title.trim(),
      summaryEs: summary.trim(),
      summaryEn: summary.trim(),
      spotsTotal: Number(spotsTotal) || 1,
    });
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.error || "No se pudo publicar el evento.");
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-extrabold text-slate-900">
        {locale === "es" ? "Crear nuevo evento" : "Create new event"}
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        {locale === "es"
          ? "Completa los datos para publicar el evento en el catálogo del campus."
          : "Fill in the details to publish the event in the campus catalog."}
      </p>

      {!currentUser && (
        <div
          role="alert"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {locale === "es"
                ? "Debes iniciar sesión con una cuenta registrada para publicar eventos."
                : "You must sign in with a registered account to publish events."}
            </span>
          </div>
          <Link
            href="/login"
            className="inline-flex min-h-[36px] items-center rounded-lg bg-[#1D4ED8] px-3 text-xs font-semibold text-white hover:bg-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {locale === "es" ? "Ir a iniciar sesión" : "Go to sign in"}
          </Link>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div>
          <label
            htmlFor="ev-title"
            className="block text-xs font-bold text-slate-800"
          >
            {locale === "es" ? "Título del evento" : "Event title"}
          </label>
          <input
            id="ev-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Hackathon de Desarrollo Web"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="ev-cat"
              className="block text-xs font-bold text-slate-800"
            >
              {locale === "es" ? "Categoría" : "Category"}
            </label>
            <select
              id="ev-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="Tecnología">Tecnología</option>
              <option value="Talleres">Talleres</option>
              <option value="Cultura">Cultura</option>
              <option value="Conferencias">Conferencias</option>
              <option value="Networking">Networking</option>
              <option value="Deportes">Deportes</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="ev-spots"
              className="block text-xs font-bold text-slate-800"
            >
              {locale === "es" ? "Cupo máximo" : "Capacity"}
            </label>
            <input
              id="ev-spots"
              type="number"
              min={5}
              value={spotsTotal}
              onChange={(e) => setSpotsTotal(Number(e.target.value))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="ev-date"
              className="block text-xs font-bold text-slate-800"
            >
              {locale === "es" ? "Fecha" : "Date"}
            </label>
            <input
              id="ev-date"
              type="text"
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          <div>
            <label
              htmlFor="ev-time"
              className="block text-xs font-bold text-slate-800"
            >
              {locale === "es" ? "Horario" : "Time"}
            </label>
            <input
              id="ev-time"
              type="text"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          <div>
            <label
              htmlFor="ev-loc"
              className="block text-xs font-bold text-slate-800"
            >
              {locale === "es" ? "Ubicación" : "Location"}
            </label>
            <input
              id="ev-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="ev-summary"
            className="block text-xs font-bold text-slate-800"
          >
            {locale === "es" ? "Descripción" : "Description"}
          </label>
          <textarea
            id="ev-summary"
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !currentUser}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 text-sm font-semibold text-white transition hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>
            {submitting
              ? locale === "es"
                ? "Publicando..."
                : "Publishing..."
              : locale === "es"
                ? "Publicar evento"
                : "Publish event"}
          </span>
        </button>
      </form>
    </div>
  );
}
