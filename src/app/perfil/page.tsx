"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Calendar,
  Eye,
  Globe,
  Heart,
  LogOut,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function ProfilePage() {
  const {
    locale,
    setLocale,
    currentUser,
    highContrast,
    setHighContrast,
    largeText,
    setLargeText,
    registeredIds,
    favorites,
  } = useApp();

  const initials = currentUser?.name
    ? currentUser.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("")
    : "—";

  const [emailReminders, setEmailReminders] = useState(true);
  const [waitlistAlerts, setWaitlistAlerts] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSavePrefs = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1D4ED8] text-lg font-bold text-white">
              {initials}
            </div>
            <div>
              {currentUser && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#1D4ED8]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {locale === "es"
                    ? `Cuenta institucional (${currentUser.role})`
                    : `Institutional account (${currentUser.role})`}
                </span>
              )}
              <h1 className="mt-1 text-xl font-extrabold text-slate-900">
                {currentUser?.name ||
                  (locale === "es" ? "Sin sesión activa" : "Not signed in")}
              </h1>
              <p className="text-xs text-slate-600">
                {currentUser
                  ? `${currentUser.email} · ${currentUser.program}`
                  : locale === "es"
                    ? "Inicia sesión o regístrate para ver tu cuenta"
                    : "Sign in or register to view your account"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/organizador/inscritos"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <Users className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
              <span>
                {locale === "es" ? "Panel de inscritos" : "Attendees panel"}
              </span>
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>
                {locale === "es" ? "Cambiar sesión" : "Switch account"}
              </span>
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <Link
            href="/mi-agenda"
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-[#1D4ED8]"
          >
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
              <span className="text-sm font-semibold text-slate-800">
                {locale === "es" ? "Eventos inscritos" : "Registered events"}
              </span>
            </div>
            <span className="text-lg font-extrabold text-[#1D4ED8]">
              {registeredIds.length}
            </span>
          </Link>

          <Link
            href="/mi-agenda"
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-[#1D4ED8]"
          >
            <div className="flex items-center gap-3">
              <Heart className="h-5 w-5 text-rose-500" aria-hidden="true" />
              <span className="text-sm font-semibold text-slate-800">
                {locale === "es" ? "Eventos guardados" : "Saved events"}
              </span>
            </div>
            <span className="text-lg font-extrabold text-slate-900">
              {favorites.length}
            </span>
          </Link>
        </div>
      </div>

      <form onSubmit={handleSavePrefs} className="mt-6 space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Eye className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
            <span>
              {locale === "es"
                ? "Preferencias de accesibilidad (WCAG 2.1 AA)"
                : "Accessibility preferences (WCAG 2.1 AA)"}
            </span>
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {locale === "es"
              ? "Ajusta la lectura y el contraste visual en toda la plataforma."
              : "Adjust readability and visual contrast across the entire platform."}
          </p>

          <div className="mt-5 space-y-4">
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
              <div>
                <span className="block text-sm font-bold text-slate-900">
                  {locale === "es" ? "Alto contraste" : "High contrast"}
                </span>
                <span className="text-xs text-slate-600">
                  {locale === "es"
                    ? "Refuerza bordes y contraste de colores para mejorar la legibilidad."
                    : "Enhances borders and color contrast for better readability."}
                </span>
              </div>
              <input
                type="checkbox"
                checked={highContrast}
                onChange={(e) => setHighContrast(e.target.checked)}
                className="h-5 w-5 accent-[#1D4ED8]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
              <div>
                <span className="block text-sm font-bold text-slate-900">
                  {locale === "es" ? "Texto ampliado" : "Large text"}
                </span>
                <span className="text-xs text-slate-600">
                  {locale === "es"
                    ? "Incrementa el tamaño base de la tipografía en pantallas y tarjetas."
                    : "Increases the base typography size across views and cards."}
                </span>
              </div>
              <input
                type="checkbox"
                checked={largeText}
                onChange={(e) => setLargeText(e.target.checked)}
                className="h-5 w-5 accent-[#1D4ED8]"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2.5">
                <Globe className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
                <div>
                  <span className="block text-sm font-bold text-slate-900">
                    {locale === "es"
                      ? "Idioma de la interfaz"
                      : "Interface language"}
                  </span>
                  <span className="text-xs text-slate-600">
                    {locale === "es"
                      ? "Cambia entre español e inglés en tiempo real."
                      : "Switch between Spanish and English in real time."}
                  </span>
                </div>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setLocale("es")}
                  className={`min-h-[36px] rounded-md px-3 transition ${
                    locale === "es"
                      ? "bg-[#1D4ED8] text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Español (ES)
                </button>
                <button
                  type="button"
                  onClick={() => setLocale("en")}
                  className={`min-h-[36px] rounded-md px-3 transition ${
                    locale === "en"
                      ? "bg-[#1D4ED8] text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  English (EN)
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Bell className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
            <span>
              {locale === "es"
                ? "Recordatorios y alertas"
                : "Reminders & alerts"}
            </span>
          </h2>

          <div className="mt-4 space-y-3">
            <label className="flex cursor-pointer items-center justify-between text-sm text-slate-800">
              <span>
                {locale === "es"
                  ? "Enviar recordatorio 24 horas antes de cada evento"
                  : "Send reminder 24 hours before each event"}
              </span>
              <input
                type="checkbox"
                checked={emailReminders}
                onChange={(e) => setEmailReminders(e.target.checked)}
                className="h-5 w-5 accent-[#1D4ED8]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between text-sm text-slate-800">
              <span>
                {locale === "es"
                  ? "Avisar si se libera un cupo en lista de espera"
                  : "Notify when a waitlist spot opens up"}
              </span>
              <input
                type="checkbox"
                checked={waitlistAlerts}
                onChange={(e) => setWaitlistAlerts(e.target.checked)}
                className="h-5 w-5 accent-[#1D4ED8]"
              />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#1D4ED8] px-5 text-sm font-semibold text-white transition hover:bg-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {locale === "es" ? "Guardar preferencias" : "Save preferences"}
            </button>
            {savedNotice && (
              <span
                role="status"
                className="text-xs font-semibold text-emerald-700"
              >
                {locale === "es"
                  ? "✓ Preferencias actualizadas"
                  : "✓ Preferences updated"}
              </span>
            )}
          </div>
        </section>
      </form>
    </div>
  );
}
