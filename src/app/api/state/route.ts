import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function GET() {
  const db = readDb();
  return NextResponse.json(db, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const db = readDb();

  if (body.action === "toggleFavorite") {
    const id = String(body.eventId);
    const exists = db.favorites.includes(id);
    const ev = db.events.find((item) => item.id === id);

    db.favorites = exists
      ? db.favorites.filter((x) => x !== id)
      : [...db.favorites, id];

    if (!exists && ev && db.currentUser) {
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        userEmail: db.currentUser.email,
        type: "favorite",
        titleEs: "Evento guardado en favoritos",
        titleEn: "Event saved to favorites",
        bodyEs: `Guardaste "${ev.titleEs}" (${ev.dateLabelEs} en ${ev.locationEs}) para revisarlo más tarde.`,
        bodyEn: `You saved "${ev.titleEn}" (${ev.dateLabelEn} at ${ev.locationEn}) to review later.`,
        href: `/eventos/${ev.id}`,
        actionLabelEs: "Ver evento",
        actionLabelEn: "View event",
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    writeDb(db);
    return NextResponse.json(db);
  }

  if (body.action === "toggleRegister") {
    const id = String(body.eventId);
    const exists = db.registeredIds.includes(id);
    const ev = db.events.find((item) => item.id === id);

    db.registeredIds = exists
      ? db.registeredIds.filter((x) => x !== id)
      : [...db.registeredIds, id];

    db.events = db.events.map((item) =>
      item.id === id
        ? {
            ...item,
            spotsTaken: Math.max(0, item.spotsTaken + (exists ? -1 : 1)),
          }
        : item
    );

    if (ev && db.currentUser) {
      if (!exists) {
        db.attendees.push({
          id: `att-${Date.now()}`,
          eventId: ev.id,
          studentCode: db.currentUser.id.slice(-6).toUpperCase(),
          name: db.currentUser.name,
          email: db.currentUser.email,
          status: "Confirmado",
          checkedIn: false,
        });

        db.notifications.unshift({
          id: `notif-${Date.now()}`,
          userEmail: db.currentUser.email,
          type: "registration",
          titleEs: "Inscripción confirmada correctamente",
          titleEn: "Registration confirmed",
          bodyEs: `Tu cupo para "${ev.titleEs}" (${ev.dateLabelEs} · ${ev.timeRange} en ${ev.locationEs}) fue reservado y agregado a Mi agenda.`,
          bodyEn: `Your spot for "${ev.titleEn}" (${ev.dateLabelEn} · ${ev.timeRange} at ${ev.locationEn}) was reserved and added to My schedule.`,
          href: `/pase/${ev.id}`,
          actionLabelEs: "Ver pase QR",
          actionLabelEn: "View QR pass",
          read: false,
          createdAt: new Date().toISOString(),
        });
      } else {
        db.attendees = db.attendees.filter(
          (a) => !(a.eventId === ev.id && a.email === db.currentUser?.email)
        );
      }
    }

    writeDb(db);
    return NextResponse.json(db);
  }

  if (body.action === "addQuestion") {
    const isRegisteredUser =
      db.currentUser &&
      db.users.some(
        (u) => u.email.toLowerCase() === db.currentUser?.email.toLowerCase()
      );

    if (!isRegisteredUser || !db.currentUser) {
      return NextResponse.json(
        { error: "Solo usuarios registrados pueden publicar preguntas." },
        { status: 401 }
      );
    }

    const text = String(body.text || "").trim();
    if (!text) {
      return NextResponse.json(
        { error: "La pregunta no puede estar vacía." },
        { status: 400 }
      );
    }

    db.questions.push({
      id: `q-${Date.now()}`,
      eventId: String(body.eventId),
      author: db.currentUser.name,
      authorEmail: db.currentUser.email,
      text,
      createdAt: new Date().toISOString(),
    });
    writeDb(db);
    return NextResponse.json(db);
  }

  if (body.action === "toggleCheckIn") {
    db.attendees = db.attendees.map((a) =>
      a.id === body.attendeeId ? { ...a, checkedIn: !a.checkedIn } : a
    );
    writeDb(db);
    return NextResponse.json(db);
  }

  if (body.action === "promoteWaitlist") {
    db.attendees = db.attendees.map((a) =>
      a.id === body.attendeeId ? { ...a, status: "Confirmado" } : a
    );
    writeDb(db);
    return NextResponse.json(db);
  }

  if (body.action === "toggleNotificationRead") {
    db.notifications = db.notifications.map((n) =>
      n.id === body.notificationId ? { ...n, read: !n.read } : n
    );
    writeDb(db);
    return NextResponse.json(db);
  }

  if (body.action === "markAllNotificationsRead") {
    db.notifications = db.notifications.map((n) => ({ ...n, read: true }));
    writeDb(db);
    return NextResponse.json(db);
  }

  return NextResponse.json({ error: "Acción no válida" }, { status: 400 });
}
