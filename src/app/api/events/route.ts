import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { CampusEvent } from "@/data/events";

export async function GET() {
  const db = readDb();
  const registeredEmails = new Set(db.users.map((u) => u.email.toLowerCase()));
  const validEvents = db.events.filter((ev) =>
    ev.organizerEmail
      ? registeredEmails.has(ev.organizerEmail.toLowerCase())
      : true
  );
  return NextResponse.json(validEvents, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const db = readDb();
  const isRegisteredUser =
    db.currentUser &&
    db.users.some(
      (u) => u.email.toLowerCase() === db.currentUser?.email.toLowerCase()
    );

  if (!isRegisteredUser || !db.currentUser) {
    return NextResponse.json(
      { error: "Debes iniciar sesión con una cuenta registrada para publicar." },
      { status: 401 }
    );
  }

  const body = (await request.json()) as Partial<CampusEvent>;
  if (!body.titleEs || !body.titleEs.trim()) {
    return NextResponse.json(
      { error: "El título es obligatorio." },
      { status: 400 }
    );
  }

  const newEvent: CampusEvent = {
    id: `ev-${Date.now()}`,
    categoryEs: body.categoryEs || "Tecnología",
    categoryEn: body.categoryEn || body.categoryEs || "Technology",
    dateLabelEs: body.dateLabelEs || "",
    dateLabelEn: body.dateLabelEn || body.dateLabelEs || "",
    timeRange: body.timeRange || "",
    locationEs: body.locationEs || "",
    locationEn: body.locationEn || body.locationEs || "",
    titleEs: body.titleEs.trim(),
    titleEn: (body.titleEn || body.titleEs).trim(),
    summaryEs: (body.summaryEs || "").trim(),
    summaryEn: (body.summaryEn || body.summaryEs || "").trim(),
    speaker: db.currentUser.name,
    organizerEmail: db.currentUser.email,
    spotsTotal: Number(body.spotsTotal) || 1,
    spotsTaken: 0,
    priceLabelEs: body.priceLabelEs || "Gratuito",
    priceLabelEn: body.priceLabelEn || "Free",
    accentColor: body.accentColor || "#1D4ED8",
  };

  db.events.unshift(newEvent);
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    userEmail: db.currentUser.email,
    type: "created",
    titleEs: "Evento publicado en el catálogo",
    titleEn: "Event published to catalog",
    bodyEs: `Publicaste "${newEvent.titleEs}" (${newEvent.dateLabelEs || "Fecha por definir"} · ${newEvent.locationEs || "Campus"}).`,
    bodyEn: `You published "${newEvent.titleEn}" (${newEvent.dateLabelEn || "TBD"} · ${newEvent.locationEn || "Campus"}).`,
    href: `/eventos/${newEvent.id}`,
    actionLabelEs: "Ver evento",
    actionLabelEn: "View event",
    read: false,
    createdAt: new Date().toISOString(),
  });
  writeDb(db);

  return NextResponse.json(newEvent, { status: 201 });
}
