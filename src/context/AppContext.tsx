"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CampusEvent } from "@/data/events";
import { Locale, TRANSLATIONS } from "@/data/translations";
import type {
  AttendeeRecord,
  NotificationRecord,
  QuestionRecord,
  UserRecord,
} from "@/lib/db";
import {
  type BackendEvent,
  type BackendUserProfile,
  createEventRequest,
  getAuthToken,
  getEventsRequest,
  getProfileRequest,
  getStateRequest,
  loginRequest,
  registerRequest,
  setAuthToken,
  updateStateRequest,
} from "@/lib/backendClient";

export type PublicUser = Omit<UserRecord, "password">;

interface LocalUserData {
  favorites: string[];
  registeredIds: string[];
  questions: QuestionRecord[];
  attendees: AttendeeRecord[];
  notifications: NotificationRecord[];
}

const LOCAL_DATA_KEY = "cc_local_data";

function readLocalData(): LocalUserData {
  if (typeof window === "undefined") {
    return {
      favorites: [],
      registeredIds: [],
      questions: [],
      attendees: [],
      notifications: [],
    };
  }
  try {
    const raw = localStorage.getItem(LOCAL_DATA_KEY);
    if (!raw) {
      return {
        favorites: [],
        registeredIds: [],
        questions: [],
        attendees: [],
        notifications: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalUserData>;
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      registeredIds: Array.isArray(parsed.registeredIds)
        ? parsed.registeredIds
        : [],
      questions: Array.isArray(parsed.questions) ? parsed.questions : [],
      attendees: Array.isArray(parsed.attendees) ? parsed.attendees : [],
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : [],
    };
  } catch {
    return {
      favorites: [],
      registeredIds: [],
      questions: [],
      attendees: [],
      notifications: [],
    };
  }
}

function writeLocalData(data: LocalUserData) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

function normalizeUser(
  raw: Partial<BackendUserProfile> | null | undefined,
  fallback?: Partial<PublicUser>
): PublicUser | null {
  if (!raw && !fallback?.email) return null;
  const email = raw?.email ?? fallback?.email ?? "";
  if (!email) return null;
  const derivedName =
    raw?.name ||
    fallback?.name ||
    email
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    id: String(raw?.id ?? raw?.sub ?? fallback?.id ?? `usr-${Date.now()}`),
    name: derivedName,
    email,
    program: raw?.program ?? fallback?.program ?? "Ingeniería de Sistemas",
    role:
      raw?.role === "organizador" || fallback?.role === "organizador"
        ? "organizador"
        : "estudiante",
  };
}

function normalizeEvent(
  raw: BackendEvent,
  extra?: Partial<CampusEvent>
): CampusEvent {
  const existing = raw as Partial<CampusEvent>;
  const title =
    existing.titleEs ||
    (typeof raw.title === "string" ? raw.title : "") ||
    extra?.titleEs ||
    "Evento sin título";
  const summary =
    existing.summaryEs ??
    (typeof raw.description === "string" ? raw.description : undefined) ??
    extra?.summaryEs ??
    "";
  const dateLabel =
    existing.dateLabelEs ??
    (typeof raw.date === "string" ? raw.date : undefined) ??
    extra?.dateLabelEs ??
    "Por definir";
  const location =
    existing.locationEs ??
    (typeof raw.location === "string" ? raw.location : undefined) ??
    extra?.locationEs ??
    "Campus";

  return {
    id: String(raw.id ?? extra?.id ?? `ev-${Date.now()}`),
    categoryEs: existing.categoryEs || extra?.categoryEs || "Tecnología",
    categoryEn:
      existing.categoryEn ||
      extra?.categoryEn ||
      existing.categoryEs ||
      extra?.categoryEs ||
      "Technology",
    dateLabelEs: dateLabel,
    dateLabelEn: existing.dateLabelEn || extra?.dateLabelEn || dateLabel,
    timeRange: existing.timeRange || extra?.timeRange || "14:00 - 16:00",
    locationEs: location,
    locationEn: existing.locationEn || extra?.locationEn || location,
    titleEs: title,
    titleEn: existing.titleEn || extra?.titleEn || title,
    summaryEs: summary,
    summaryEn: existing.summaryEn || extra?.summaryEn || summary,
    speaker: existing.speaker || extra?.speaker || "Organizador Campus",
    organizerEmail: existing.organizerEmail || extra?.organizerEmail,
    spotsTotal: Number(existing.spotsTotal ?? extra?.spotsTotal ?? 50),
    spotsTaken: Number(existing.spotsTaken ?? extra?.spotsTaken ?? 0),
    priceLabelEs: existing.priceLabelEs || extra?.priceLabelEs || "Gratuito",
    priceLabelEn: existing.priceLabelEn || extra?.priceLabelEn || "Free",
    accentColor: existing.accentColor || extra?.accentColor || "#1D4ED8",
  };
}

interface AppContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (typeof TRANSLATIONS)[Locale];
  events: CampusEvent[];
  addEvent: (
    newEvent: Partial<CampusEvent>
  ) => Promise<{ ok: boolean; error?: string }>;
  favorites: string[];
  toggleFavorite: (eventId: string) => Promise<void>;
  registeredIds: string[];
  toggleRegister: (eventId: string) => Promise<void>;
  questions: QuestionRecord[];
  addQuestion: (eventId: string, text: string) => Promise<void>;
  attendees: AttendeeRecord[];
  toggleCheckIn: (attendeeId: string) => Promise<void>;
  promoteWaitlist: (attendeeId: string) => Promise<void>;
  notifications: NotificationRecord[];
  toggleNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  currentUser: PublicUser | null;
  loginUser: (payload: {
    email: string;
    password: string;
    role: "estudiante" | "organizador";
  }) => Promise<{
    ok: boolean;
    error?: string;
    role?: "estudiante" | "organizador";
  }>;
  registerUser: (payload: {
    name: string;
    email: string;
    password: string;
    program: string;
    role: "estudiante" | "organizador";
  }) => Promise<{
    ok: boolean;
    error?: string;
    role?: "estudiante" | "organizador";
  }>;
  logoutUser: () => Promise<void>;
  highContrast: boolean;
  setHighContrast: React.Dispatch<React.SetStateAction<boolean>>;
  largeText: boolean;
  setLargeText: React.Dispatch<React.SetStateAction<boolean>>;
  isLoaded: boolean;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("es");
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [registeredIds, setRegisteredIds] = useState<string[]>([]);
  const [questions, setQuestions] = useState<QuestionRecord[]>([]);
  const [attendees, setAttendees] = useState<AttendeeRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const persistLocal = (next: Partial<LocalUserData>) => {
    const merged: LocalUserData = {
      favorites: next.favorites ?? favorites,
      registeredIds: next.registeredIds ?? registeredIds,
      questions: next.questions ?? questions,
      attendees: next.attendees ?? attendees,
      notifications: next.notifications ?? notifications,
    };
    writeLocalData(merged);
  };

  const refreshAll = async (): Promise<PublicUser | null> => {
    let activeUser: PublicUser | null = null;
    try {
      const local = readLocalData();
      setFavorites(local.favorites);
      setRegisteredIds(local.registeredIds);
      setQuestions(local.questions);
      setAttendees(local.attendees);
      setNotifications(local.notifications);

      const token = getAuthToken();
      if (token) {
        try {
          const profile = await getProfileRequest();
          activeUser = normalizeUser(profile);
          setCurrentUser(activeUser);
        } catch {
          setAuthToken(null);
          setCurrentUser(null);
        }
      }

      const [eventsRes, stateRes] = await Promise.allSettled([
        getEventsRequest(),
        getStateRequest(),
      ]);

      const fromEvents =
        eventsRes.status === "fulfilled" && Array.isArray(eventsRes.value)
          ? eventsRes.value.map((e) => normalizeEvent(e))
          : [];

      const fromState =
        stateRes.status === "fulfilled" && Array.isArray(stateRes.value?.events)
          ? (stateRes.value.events as BackendEvent[]).map((e) =>
              normalizeEvent(e)
            )
          : [];

      const mergedMap = new Map<string, CampusEvent>();
      for (const ev of fromState) mergedMap.set(ev.id, ev);
      for (const ev of fromEvents) {
        const prev = mergedMap.get(ev.id);
        mergedMap.set(ev.id, prev ? { ...prev, ...ev } : ev);
      }

      setEvents(Array.from(mergedMap.values()));
    } catch {
      // ignore initial load errors if backend is offline
    } finally {
      setIsLoaded(true);
    }
    return activeUser;
  };

  useEffect(() => {
    refreshAll();
  }, []);

  const addEvent = async (
    newEvent: Partial<CampusEvent>
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const createdRaw = await createEventRequest({
        title: newEvent.titleEs || newEvent.titleEn || "",
        description: newEvent.summaryEs || newEvent.summaryEn || undefined,
        date: newEvent.dateLabelEs || newEvent.dateLabelEn || undefined,
        location: newEvent.locationEs || newEvent.locationEn || undefined,
      });

      const created = normalizeEvent(createdRaw, {
        ...newEvent,
        speaker: currentUser?.name || "Organizador Campus",
        organizerEmail: currentUser?.email,
      });

      const nextEvents = [
        created,
        ...events.filter((ev) => ev.id !== created.id),
      ];
      setEvents(nextEvents);

      try {
        await updateStateRequest({ events: nextEvents });
      } catch {
        // state sync is best-effort after event creation
      }

      if (currentUser) {
        const nextNotifs: NotificationRecord[] = [
          {
            id: `notif-${Date.now()}`,
            userEmail: currentUser.email,
            type: "created",
            titleEs: "Evento publicado en el catálogo",
            titleEn: "Event published to catalog",
            bodyEs: `Publicaste "${created.titleEs}" (${created.dateLabelEs} · ${created.locationEs}).`,
            bodyEn: `You published "${created.titleEn}" (${created.dateLabelEn} · ${created.locationEn}).`,
            href: `/eventos/${created.id}`,
            actionLabelEs: "Ver evento",
            actionLabelEn: "View event",
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...notifications,
        ];
        setNotifications(nextNotifs);
        persistLocal({ notifications: nextNotifs });
      }

      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "No se pudo publicar el evento.",
      };
    }
  };

  const toggleFavorite = async (eventId: string) => {
    const exists = favorites.includes(eventId);
    const nextFavorites = exists
      ? favorites.filter((id) => id !== eventId)
      : [...favorites, eventId];
    setFavorites(nextFavorites);

    let nextNotifs = notifications;
    const ev = events.find((item) => item.id === eventId);
    if (!exists && ev && currentUser) {
      nextNotifs = [
        {
          id: `notif-${Date.now()}`,
          userEmail: currentUser.email,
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
        },
        ...notifications,
      ];
      setNotifications(nextNotifs);
    }

    persistLocal({ favorites: nextFavorites, notifications: nextNotifs });
  };

  const toggleRegister = async (eventId: string) => {
    const exists = registeredIds.includes(eventId);
    const nextRegistered = exists
      ? registeredIds.filter((id) => id !== eventId)
      : [...registeredIds, eventId];
    setRegisteredIds(nextRegistered);

    const nextEvents = events.map((ev) =>
      ev.id === eventId
        ? {
            ...ev,
            spotsTaken: Math.max(0, ev.spotsTaken + (exists ? -1 : 1)),
          }
        : ev
    );
    setEvents(nextEvents);

    let nextAttendees = attendees;
    let nextNotifs = notifications;
    const ev = events.find((item) => item.id === eventId);
    if (ev && currentUser) {
      if (!exists) {
        nextAttendees = [
          ...attendees,
          {
            id: `att-${Date.now()}`,
            eventId: ev.id,
            studentCode: currentUser.id.slice(-6).toUpperCase(),
            name: currentUser.name,
            email: currentUser.email,
            status: "Confirmado",
            checkedIn: false,
          },
        ];
        nextNotifs = [
          {
            id: `notif-${Date.now()}`,
            userEmail: currentUser.email,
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
          },
          ...notifications,
        ];
      } else {
        nextAttendees = attendees.filter(
          (a) => !(a.eventId === ev.id && a.email === currentUser.email)
        );
      }
      setAttendees(nextAttendees);
      setNotifications(nextNotifs);
    }

    persistLocal({
      registeredIds: nextRegistered,
      attendees: nextAttendees,
      notifications: nextNotifs,
    });

    if (getAuthToken()) {
      try {
        await updateStateRequest({ events: nextEvents });
      } catch {
        // best-effort state persistence
      }
    }
  };

  const addQuestion = async (eventId: string, text: string) => {
    if (!currentUser || !text.trim()) return;
    const nextQuestions: QuestionRecord[] = [
      ...questions,
      {
        id: `q-${Date.now()}`,
        eventId,
        author: currentUser.name,
        authorEmail: currentUser.email,
        text: text.trim(),
        createdAt: new Date().toISOString(),
      },
    ];
    setQuestions(nextQuestions);
    persistLocal({ questions: nextQuestions });
  };

  const toggleCheckIn = async (attendeeId: string) => {
    const nextAttendees = attendees.map((a) =>
      a.id === attendeeId ? { ...a, checkedIn: !a.checkedIn } : a
    );
    setAttendees(nextAttendees);
    persistLocal({ attendees: nextAttendees });
  };

  const promoteWaitlist = async (attendeeId: string) => {
    const nextAttendees = attendees.map((a) =>
      a.id === attendeeId ? { ...a, status: "Confirmado" as const } : a
    );
    setAttendees(nextAttendees);
    persistLocal({ attendees: nextAttendees });
  };

  const toggleNotificationRead = async (notificationId: string) => {
    const nextNotifs = notifications.map((n) =>
      n.id === notificationId ? { ...n, read: !n.read } : n
    );
    setNotifications(nextNotifs);
    persistLocal({ notifications: nextNotifs });
  };

  const markAllNotificationsRead = async () => {
    const nextNotifs = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(nextNotifs);
    persistLocal({ notifications: nextNotifs });
  };

  const loginUser = async (payload: {
    email: string;
    password: string;
    role: "estudiante" | "organizador";
  }) => {
    try {
      const data = await loginRequest(payload.email, payload.password);
      const userFromLogin = normalizeUser(data.user, {
        email: payload.email.trim(),
        role: payload.role,
      });
      if (userFromLogin) setCurrentUser(userFromLogin);

      const profileUser = await refreshAll();
      const finalUser = profileUser ?? userFromLogin;
      return {
        ok: true,
        role: finalUser?.role ?? payload.role,
      };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error ? err.message : "No se pudo iniciar sesión.",
      };
    }
  };

  const registerUser = async (payload: {
    name: string;
    email: string;
    password: string;
    program: string;
    role: "estudiante" | "organizador";
  }) => {
    try {
      const data = await registerRequest(payload);
      const userFromReg = normalizeUser(data?.user, {
        name: payload.name.trim(),
        email: payload.email.trim(),
        program: payload.program.trim(),
        role: payload.role,
      });
      if (userFromReg) setCurrentUser(userFromReg);

      const profileUser = await refreshAll();
      const finalUser = profileUser ?? userFromReg;
      return {
        ok: true,
        role: finalUser?.role ?? payload.role,
      };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "No se pudo completar el registro.",
      };
    }
  };

  const logoutUser = async () => {
    setAuthToken(null);
    setCurrentUser(null);
  };

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        t: TRANSLATIONS[locale],
        events,
        addEvent,
        favorites,
        toggleFavorite,
        registeredIds,
        toggleRegister,
        questions,
        addQuestion,
        attendees,
        toggleCheckIn,
        promoteWaitlist,
        notifications,
        toggleNotificationRead,
        markAllNotificationsRead,
        currentUser,
        loginUser,
        registerUser,
        logoutUser,
        highContrast,
        setHighContrast,
        largeText,
        setLargeText,
        isLoaded,
      }}
    >
      <div
        className={`${largeText ? "text-[18px]" : "text-[16px]"} ${
          highContrast ? "contrast-125" : ""
        }`}
      >
        {children}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
