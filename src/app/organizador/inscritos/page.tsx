"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  PlusCircle,
  Search,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function OrganizerAttendeesPage() {
  const {
    locale,
    events,
    attendees: allAttendees,
    toggleCheckIn,
    promoteWaitlist,
  } = useApp();
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id ?? "");
  const [activeTab, setActiveTab] = useState<"attendees" | "waitlist">(
    "attendees"
  );
  const [query, setQuery] = useState("");

  const selectedEvent =
    events.find((ev) => ev.id === selectedEventId) ?? events[0];

  const eventAttendees = useMemo(
    () =>
      allAttendees.filter(
        (a) =>
          a.eventId === selectedEvent?.id && a.status === "Confirmado"
      ),
    [allAttendees, selectedEvent?.id]
  );

  const waitlist = useMemo(
    () =>
      allAttendees.filter(
        (a) =>
          a.eventId === selectedEvent?.id && a.status === "Lista de espera"
      ),
    [allAttendees, selectedEvent?.id]
  );

  const checkedInCount = eventAttendees.filter((a) => a.checkedIn).length;
  const attendanceRate =
    eventAttendees.length > 0
      ? Math.round((checkedInCount / eventAttendees.length) * 100)
      : 0;
  const occupancyRate = selectedEvent
    ? Math.min(
        100,
        Math.round((selectedEvent.spotsTaken / selectedEvent.spotsTotal) * 100)
      )
    : 0;

  const filteredAttendees = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return eventAttendees;
    return eventAttendees.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.studentCode.toLowerCase().includes(q)
    );
  }, [eventAttendees, query]);

  const handleExportCsv = () => {
    const rows = [
      ["Codigo", "Nombre", "Correo", "Estado", "CheckIn"],
      ...eventAttendees.map((a) => [
        a.studentCode,
        a.name,
        a.email,
        a.status,
        a.checkedIn ? "Si" : "No",
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `inscritos-${selectedEvent?.id ?? "evento"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            {locale === "es" ? "Modo organizador" : "Organizer mode"}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {locale === "es"
              ? "Inscritos, check-in y analítica"
              : "Attendees, check-in & analytics"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={eventAttendees.length === 0}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <Download className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
            <span>{locale === "es" ? "Exportar CSV" : "Export CSV"}</span>
          </button>
          <Link
            href="/organizador/crear"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white transition hover:bg-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>{locale === "es" ? "Nuevo evento" : "New event"}</span>
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <label
          htmlFor="org-event-select"
          className="block text-xs font-bold text-slate-800"
        >
          {locale === "es" ? "Evento seleccionado" : "Selected event"}
        </label>
        <select
          id="org-event-select"
          value={selectedEvent?.id ?? ""}
          onChange={(e) => setSelectedEventId(e.target.value)}
          className="mt-2 min-h-[44px] w-full max-w-xl rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {locale === "es" ? ev.titleEs : ev.titleEn} (
              {locale === "es" ? ev.dateLabelEs : ev.dateLabelEn})
            </option>
          ))}
        </select>
      </div>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{locale === "es" ? "Ocupación cupos" : "Capacity fill"}</span>
            <Users className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {selectedEvent?.spotsTaken ?? 0}{" "}
            <span className="text-xs font-normal text-slate-500">
              / {selectedEvent?.spotsTotal ?? 0}
            </span>
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#1D4ED8]"
              style={{ width: `${occupancyRate}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>
              {locale === "es" ? "Check-in registrados" : "Checked in"}
            </span>
            <UserCheck
              className="h-4 w-4 text-emerald-600"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {checkedInCount}{" "}
            <span className="text-xs font-normal text-slate-500">
              / {eventAttendees.length}
            </span>
          </p>
          <p className="mt-2 text-xs font-medium text-emerald-700">
            {locale === "es" ? "Control QR activo" : "QR check-in active"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>
              {locale === "es" ? "Tasa de asistencia" : "Attendance rate"}
            </span>
            <BarChart3 className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {attendanceRate}%
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {locale === "es"
              ? "Actualizado en tiempo real"
              : "Updated in real time"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{locale === "es" ? "Lista de espera" : "Waitlist"}</span>
            <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {waitlist.length}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {locale === "es"
              ? "Pendientes de aprobación"
              : "Pending approval"}
          </p>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("attendees")}
              className={`min-h-[40px] rounded-full px-4 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                activeTab === "attendees"
                  ? "bg-[#1D4ED8] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {locale === "es" ? "Inscritos" : "Registered"} (
              {eventAttendees.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("waitlist")}
              className={`min-h-[40px] rounded-full px-4 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                activeTab === "waitlist"
                  ? "bg-[#1D4ED8] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {locale === "es" ? "Lista de espera" : "Waitlist"} (
              {waitlist.length})
            </button>
          </div>

          {activeTab === "attendees" && (
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  locale === "es"
                    ? "Buscar por nombre, correo o código..."
                    : "Search by name, email, or code..."
                }
                aria-label={
                  locale === "es" ? "Buscar asistente" : "Search attendee"
                }
                className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
          )}
        </div>

        {activeTab === "attendees" ? (
          filteredAttendees.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-600">
              {locale === "es"
                ? "No hay inscritos registrados para este evento."
                : "No registered attendees for this event yet."}
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {filteredAttendees.map((person) => (
                <div
                  key={person.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {person.name}{" "}
                      <span className="ml-2 font-mono text-xs font-medium text-slate-500">
                        {person.studentCode}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600">{person.email}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleCheckIn(person.id)}
                    className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                      person.checkedIn
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        : "bg-slate-900 text-white hover:bg-slate-800"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {person.checkedIn
                        ? locale === "es"
                          ? "Asistencia confirmada"
                          : "Checked in"
                        : locale === "es"
                          ? "Marcar check-in"
                          : "Check in"}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          )
        ) : waitlist.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-600">
            {locale === "es"
              ? "No hay personas en lista de espera para este evento."
              : "No one is currently on the waitlist for this event."}
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {waitlist.map((person) => (
              <div
                key={person.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {person.name}{" "}
                    <span className="ml-2 font-mono text-xs font-medium text-slate-500">
                      {person.studentCode}
                    </span>
                  </p>
                  <p className="text-xs text-slate-600">{person.email}</p>
                </div>

                <button
                  type="button"
                  onClick={() => promoteWaitlist(person.id)}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white transition hover:bg-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {locale === "es" ? "Aprobar cupo" : "Approve spot"}
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
