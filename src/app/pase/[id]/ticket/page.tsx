import React, { Suspense } from "react";
import { Calendar, CheckCircle2, MapPin, Ticket, User } from "lucide-react";
import { readDb } from "@/lib/db";

interface TicketEventData {
  id: string;
  title: string;
  category: string;
  dateLabel: string;
  timeRange: string;
  location: string;
}

function toTicketEvent(raw: Record<string, unknown>): TicketEventData {
  const title =
    (typeof raw.titleEs === "string" && raw.titleEs) ||
    (typeof raw.title === "string" && raw.title) ||
    "Evento CampusConecta";
  const category =
    (typeof raw.categoryEs === "string" && raw.categoryEs) || "Campus";
  const dateLabel =
    (typeof raw.dateLabelEs === "string" && raw.dateLabelEs) ||
    (typeof raw.date === "string" && raw.date) ||
    "Por definir";
  const timeRange =
    (typeof raw.timeRange === "string" && raw.timeRange) || "14:00 - 16:00";
  const location =
    (typeof raw.locationEs === "string" && raw.locationEs) ||
    (typeof raw.location === "string" && raw.location) ||
    "Campus";

  return {
    id: String(raw.id ?? ""),
    title,
    category,
    dateLabel,
    timeRange,
    location,
  };
}

async function fetchEventFromBackend(
  rawId: string
): Promise<TicketEventData | null> {
  const apiUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3001";

  try {
    const res = await fetch(`${apiUrl}/events`, { cache: "no-store" });
    if (res.ok) {
      const list = (await res.json()) as Record<string, unknown>[];
      if (Array.isArray(list)) {
        const match = list.find((ev) => String(ev.id) === rawId);
        if (match) return toTicketEvent(match);
      }
    }
  } catch {
    // fallback below
  }

  try {
    const res = await fetch(`${apiUrl}/state`, { cache: "no-store" });
    if (res.ok) {
      const state = (await res.json()) as {
        events?: Record<string, unknown>[];
      };
      if (Array.isArray(state?.events)) {
        const match = state.events.find((ev) => String(ev.id) === rawId);
        if (match) return toTicketEvent(match);
      }
    }
  } catch {
    // fallback below
  }

  return null;
}

async function TicketServerView({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const rawId = decodeURIComponent(String(id || ""));
  const db = readDb();

  const backendEvent = await fetchEventFromBackend(rawId);
  const localEvent = db.events.find((ev) => ev.id === rawId);
  const event: TicketEventData | null =
    backendEvent ??
    (localEvent
      ? toTicketEvent(localEvent as unknown as Record<string, unknown>)
      : null);

  const passCode = `CC-${String(rawId || "PASS")
    .slice(0, 8)
    .toUpperCase()}`;

  if (!event) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm font-semibold text-slate-800">
            Ticket no encontrado.
          </p>
        </div>
      </div>
    );
  }

  const attendee =
    db.attendees.find((a) => a.eventId === event.id) ?? db.currentUser;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <article className="w-full max-w-sm overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
        <div className="bg-[#1E3A8A] px-6 py-6 text-white">
          <div className="flex items-center justify-between text-[11px] font-bold tracking-wider text-blue-100">
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="h-4 w-4" aria-hidden="true" />
              CAMPUSCONECTA · TICKET
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Válido
            </span>
          </div>
          <span className="mt-4 inline-block rounded-md bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-blue-50">
            {event.category}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold leading-tight">
            {event.title}
          </h1>
        </div>

        <div className="relative border-b border-dashed border-slate-200 bg-white px-6 py-5">
          <div className="space-y-3 text-sm text-slate-700">
            <div className="flex items-center gap-2.5">
              <User
                className="h-4 w-4 shrink-0 text-[#1D4ED8]"
                aria-hidden="true"
              />
              <span className="font-medium text-slate-900">
                {attendee
                  ? `${attendee.name} · ${attendee.email}`
                  : "Asistente registrado"}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Calendar
                className="h-4 w-4 shrink-0 text-[#1D4ED8]"
                aria-hidden="true"
              />
              <span>
                {event.dateLabel} · {event.timeRange}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin
                className="h-4 w-4 shrink-0 text-[#1D4ED8]"
                aria-hidden="true"
              />
              <span>{event.location}</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 px-6 py-5 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
            Código de ingreso
          </p>
          <p className="mt-1 font-mono text-xl font-extrabold tracking-wider text-slate-900">
            {passCode}
          </p>
        </div>
      </article>
    </div>
  );
}

export default function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-600">
          Cargando ticket...
        </div>
      }
    >
      <TicketServerView params={params} />
    </Suspense>
  );
}
