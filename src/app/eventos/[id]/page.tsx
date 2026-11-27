"use client";

import React, { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  MessageSquare,
  QrCode,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

function EventDetailContent() {
  const params = useParams<{ id: string }>();
  const {
    locale,
    events,
    favorites,
    toggleFavorite,
    registeredIds,
    toggleRegister,
    questions,
    addQuestion,
    currentUser,
  } = useApp();

  const [newQuestion, setNewQuestion] = useState("");

  const event = events.find((ev) => ev.id === params.id);

  if (!event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">
          {locale === "es" ? "Evento no encontrado" : "Event not found"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {locale === "es"
            ? "Aún no hay un evento registrado con este identificador."
            : "There is no registered event with this identifier yet."}
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === "es" ? "Volver al inicio" : "Back to home"}</span>
        </Link>
      </div>
    );
  }

  const isFav = favorites.includes(event.id);
  const isRegistered = registeredIds.includes(event.id);
  const eventQuestions = questions.filter((q) => q.eventId === event.id);

  const category = locale === "es" ? event.categoryEs : event.categoryEn;
  const dateLabel = locale === "es" ? event.dateLabelEs : event.dateLabelEn;
  const location = locale === "es" ? event.locationEs : event.locationEn;
  const title = locale === "es" ? event.titleEs : event.titleEn;
  const summary = locale === "es" ? event.summaryEs : event.summaryEn;
  const availableSpots = Math.max(0, event.spotsTotal - event.spotsTaken);

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !currentUser) return;
    await addQuestion(event.id, newQuestion.trim());
    setNewQuestion("");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-2 text-xs text-slate-600"
      >
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-[#1D4ED8] hover:underline focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === "es" ? "Explorar eventos" : "Explore events"}</span>
        </Link>
        <span>/</span>
        <span>{category}</span>
        <span>/</span>
        <span className="truncate font-semibold text-slate-900">{title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                {category}
              </span>
              <button
                type="button"
                onClick={() => toggleFavorite(event.id)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <Heart
                  className={`h-4 w-4 ${isFav ? "fill-rose-500 text-rose-500" : ""}`}
                  aria-hidden="true"
                />
                <span>
                  {locale === "es"
                    ? isFav
                      ? "Guardado"
                      : "Guardar"
                    : isFav
                      ? "Saved"
                      : "Save"}
                </span>
              </button>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {title}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base">
              {summary}
            </p>

            <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-5 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2.5 text-slate-700">
                <Calendar
                  className="h-4 w-4 text-[#1D4ED8]"
                  aria-hidden="true"
                />
                <span>{dateLabel}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Clock className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                <span>{event.timeRange}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <MapPin className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                <span>{location}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <User className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                <span>{event.speaker}</span>
              </div>
            </dl>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <MessageSquare
                className="h-5 w-5 text-[#1D4ED8]"
                aria-hidden="true"
              />
              <span>
                {locale === "es" ? "Preguntas del evento" : "Event Q&A"}
              </span>
            </h2>

            <div className="mt-4 space-y-3">
              {eventQuestions.length === 0 ? (
                <p className="text-sm text-slate-500">
                  {locale === "es"
                    ? "Todavía no hay preguntas en este evento."
                    : "There are no questions for this event yet."}
                </p>
              ) : (
                eventQuestions.map((q) => (
                  <div key={q.id} className="rounded-xl bg-slate-50 p-3.5">
                    <p className="text-xs font-bold text-slate-800">
                      {q.author}
                    </p>
                    <p className="mt-1 text-sm text-slate-700">{q.text}</p>
                  </div>
                ))
              )}
            </div>

            {currentUser ? (
              <form
                onSubmit={handleAddQuestion}
                className="mt-4 flex flex-col gap-3 sm:flex-row"
              >
                <label htmlFor="question-input" className="sr-only">
                  {locale === "es" ? "Escribe una pregunta" : "Ask a question"}
                </label>
                <input
                  id="question-input"
                  type="text"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder={
                    locale === "es"
                      ? "Escribe una pregunta para el organizador..."
                      : "Write a question for the organizer..."
                  }
                  className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {locale === "es" ? "Publicar" : "Post"}
                </button>
              </form>
            ) : (
              <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                {locale === "es"
                  ? "Debes "
                  : "You must "}
                <Link
                  href="/login"
                  className="font-semibold text-[#1D4ED8] underline"
                >
                  {locale === "es" ? "iniciar sesión" : "sign in"}
                </Link>
                {locale === "es"
                  ? " con una cuenta registrada para publicar preguntas."
                  : " with a registered account to post questions."}
              </p>
            )}
          </section>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            {locale === "es" ? "Cupos disponibles" : "Available spots"}
          </p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {availableSpots}{" "}
            <span className="text-xs font-normal text-slate-500">
              / {event.spotsTotal}
            </span>
          </p>

          <button
            type="button"
            onClick={() => toggleRegister(event.id)}
            className={`mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
              isRegistered
                ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                : "bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
            }`}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {locale === "es"
                ? isRegistered
                  ? "Cancelar inscripción"
                  : "Inscribirse al evento"
                : isRegistered
                  ? "Cancel registration"
                  : "Register for event"}
            </span>
          </button>

          {isRegistered && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              <p className="font-bold">
                {locale === "es"
                  ? "¡Inscripción confirmada!"
                  : "Registration confirmed!"}
              </p>
              <p className="mt-1">
                {locale === "es"
                  ? "Ya tienes este evento en Mi agenda con tu pase digital."
                  : "This event is now in My schedule with your digital pass."}
              </p>
              <Link
                href={`/pase/${event.id}`}
                className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 font-bold text-emerald-800 underline focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                <span>
                  {locale === "es" ? "Ver pase QR" : "View QR pass"}
                </span>
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function EventDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-10 text-sm text-slate-600">
          Cargando evento...
        </div>
      }
    >
      <EventDetailContent />
    </Suspense>
  );
}
