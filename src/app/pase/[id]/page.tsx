"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useApp } from "@/context/AppContext";

const LAN_HOST = "192.168.0.10";

function EventPassContent() {
  const params = useParams<{ id: string }>();
  const { locale, events, currentUser } = useApp();
  const [ticketUrl, setTicketUrl] = useState(`/pase/${params.id}/ticket`);

  useEffect(() => {
    const origin = window.location.origin;
    const port = window.location.port ? `:${window.location.port}` : "";
    const base =
      origin.includes("localhost") || origin.includes("127.0.0.1")
        ? `http://${LAN_HOST}${port}`
        : origin;
    setTicketUrl(`${base}/pase/${params.id}/ticket`);
  }, [params.id]);

  const event = events.find((ev) => ev.id === params.id);
  if (!event) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center text-sm text-slate-600">
        {locale === "es" ? "Evento no encontrado." : "Event not found."}
      </div>
    );
  }

  const title = locale === "es" ? event.titleEs : event.titleEn;
  const dateLabel = locale === "es" ? event.dateLabelEs : event.dateLabelEn;
  const location = locale === "es" ? event.locationEs : event.locationEn;
  const passCode = `CC-${event.id.slice(0, 8).toUpperCase()}`;

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <Link
        href={`/eventos/${event.id}`}
        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{locale === "es" ? "Volver al detalle" : "Back to event"}</span>
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1D4ED8]">
          CAMPUSCONECTA · PASS
        </span>
        <h1 className="mt-4 text-xl font-extrabold text-slate-900">{title}</h1>
        {currentUser && (
          <p className="mt-1 text-xs text-slate-500">
            {currentUser.name} · {currentUser.email}
          </p>
        )}

        <div className="mx-auto my-6 flex w-52 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4">
          <QRCodeSVG
            value={ticketUrl}
            size={152}
            level="M"
            includeMargin={false}
          />
          <span className="mt-2 font-mono text-xs font-bold text-slate-700">
            {passCode}
          </span>
        </div>

        <Link
          href={`/pase/${event.id}/ticket`}
          className="mb-5 inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-[#1D4ED8] hover:bg-slate-50"
        >
          {locale === "es" ? "Abrir vista de ticket" : "Open ticket view"}
        </Link>

        <div className="flex flex-wrap justify-center gap-6 border-t border-slate-100 pt-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
            {dateLabel} · {event.timeRange}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
            {location}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function EventPassPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-4 py-12 text-sm text-slate-600">
          Cargando pase...
        </div>
      }
    >
      <EventPassContent />
    </Suspense>
  );
}
