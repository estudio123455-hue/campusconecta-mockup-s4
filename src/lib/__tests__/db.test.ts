import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { readDb, writeDb, type DatabaseSchema } from "../db";

const dbFile = path.join(process.cwd(), "data", "campusconecta.json");
let originalContent: string | null = null;

before(() => {
  if (fs.existsSync(dbFile)) {
    originalContent = fs.readFileSync(dbFile, "utf-8");
  }
});

after(() => {
  if (originalContent !== null) {
    fs.writeFileSync(dbFile, originalContent, "utf-8");
  } else if (fs.existsSync(dbFile)) {
    fs.unlinkSync(dbFile);
  }
});

test("la base de datos inicia sin eventos ni notificaciones falsas", () => {
  if (fs.existsSync(dbFile)) {
    fs.unlinkSync(dbFile);
  }
  const db = readDb();
  assert.deepEqual(db.events, []);
  assert.deepEqual(db.questions, []);
  assert.deepEqual(db.notifications, []);
  assert.equal(db.currentUser, null);
});

test("guarda y recupera un usuario y un evento real en disco", () => {
  const sample: DatabaseSchema = {
    events: [
      {
        id: "ev-test-1",
        categoryEs: "Tecnología",
        categoryEn: "Technology",
        dateLabelEs: "27 NOV",
        dateLabelEn: "NOV 27",
        timeRange: "14:00 - 16:00",
        locationEs: "Auditorio Central",
        locationEn: "Central Auditorium",
        titleEs: "Taller de Pruebas",
        titleEn: "Testing Workshop",
        summaryEs: "Prueba real",
        summaryEn: "Real test",
        speaker: "Emile Bottagisio",
        spotsTotal: 30,
        spotsTaken: 0,
        priceLabelEs: "Gratuito",
        priceLabelEn: "Free",
        accentColor: "#1D4ED8",
      },
    ],
    favorites: [],
    registeredIds: [],
    questions: [],
    attendees: [],
    notifications: [
      {
        id: "notif-test-1",
        userEmail: "emile@uniandes.edu.co",
        type: "created",
        titleEs: "Evento publicado en el catálogo",
        titleEn: "Event published to catalog",
        bodyEs: 'Publicaste "Taller de Pruebas".',
        bodyEn: 'You published "Testing Workshop".',
        href: "/eventos/ev-test-1",
        actionLabelEs: "Ver evento",
        actionLabelEn: "View event",
        read: false,
        createdAt: "2026-11-27T18:00:00.000Z",
      },
    ],
    users: [
      {
        id: "usr-202223504",
        name: "Emile Bottagisio",
        email: "emile@uniandes.edu.co",
        password: "Secret123!",
        program: "Ingeniería de Sistemas",
        role: "organizador",
      },
    ],
    currentUser: {
      id: "usr-202223504",
      name: "Emile Bottagisio",
      email: "emile@uniandes.edu.co",
      program: "Ingeniería de Sistemas",
      role: "organizador",
    },
  };

  writeDb(sample);
  const loaded = readDb();
  assert.equal(loaded.events.length, 1);
  assert.equal(loaded.events[0].titleEs, "Taller de Pruebas");
  assert.equal(loaded.notifications.length, 1);
  assert.equal(loaded.currentUser?.name, "Emile Bottagisio");
});
