import fs from "fs";
import path from "path";
import { CampusEvent } from "@/data/events";

export interface QuestionRecord {
  id: string;
  eventId: string;
  author: string;
  authorEmail: string;
  text: string;
  createdAt: string;
}

export interface AttendeeRecord {
  id: string;
  eventId: string;
  studentCode: string;
  name: string;
  email: string;
  status: "Confirmado" | "Lista de espera";
  checkedIn: boolean;
}

export interface NotificationRecord {
  id: string;
  userEmail: string;
  type: "registration" | "favorite" | "created";
  titleEs: string;
  titleEn: string;
  bodyEs: string;
  bodyEn: string;
  href: string;
  actionLabelEs: string;
  actionLabelEn: string;
  read: boolean;
  createdAt: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  program: string;
  role: "estudiante" | "organizador";
}

export interface DatabaseSchema {
  events: CampusEvent[];
  favorites: string[];
  registeredIds: string[];
  questions: QuestionRecord[];
  attendees: AttendeeRecord[];
  notifications: NotificationRecord[];
  users: UserRecord[];
  currentUser: Omit<UserRecord, "password"> | null;
}

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "campusconecta.json");

const DEFAULT_DB: DatabaseSchema = {
  events: [],
  favorites: [],
  registeredIds: [],
  questions: [],
  attendees: [],
  notifications: [],
  users: [],
  currentUser: null,
};

export function readDb(): DatabaseSchema {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
    return DEFAULT_DB;
  }
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
  return {
    events: Array.isArray(parsed.events) ? parsed.events : [],
    favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
    registeredIds: Array.isArray(parsed.registeredIds)
      ? parsed.registeredIds
      : [],
    questions: Array.isArray(parsed.questions) ? parsed.questions : [],
    attendees: Array.isArray(parsed.attendees) ? parsed.attendees : [],
    notifications: Array.isArray(parsed.notifications)
      ? parsed.notifications
      : [],
    users: Array.isArray(parsed.users) ? parsed.users : [],
    currentUser: parsed.currentUser ?? null,
  };
}

export function writeDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}
