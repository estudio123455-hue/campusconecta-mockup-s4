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

export type PublicUser = Omit<UserRecord, "password">;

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

  const refreshState = async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.events) setEvents(data.events);
      if (data.favorites) setFavorites(data.favorites);
      if (data.registeredIds) setRegisteredIds(data.registeredIds);
      if (data.questions) setQuestions(data.questions);
      if (data.attendees) setAttendees(data.attendees);
      if (data.notifications) setNotifications(data.notifications);
      if (data.currentUser !== undefined) setCurrentUser(data.currentUser);
    } catch {
      // ignore network error on initial load
    } finally {
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    refreshState();
  }, []);

  const syncAction = async (payload: Record<string, unknown>) => {
    const res = await fetch("/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setEvents(data.events);
      setFavorites(data.favorites);
      setRegisteredIds(data.registeredIds);
      setQuestions(data.questions);
      setAttendees(data.attendees);
      if (data.notifications) setNotifications(data.notifications);
      if (data.currentUser !== undefined) setCurrentUser(data.currentUser);
    }
  };

  const addEvent = async (
    newEvent: Partial<CampusEvent>
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEvent),
      });
      const data = await res.json();
      if (!res.ok) {
        return {
          ok: false,
          error: data.error || "No se pudo publicar el evento.",
        };
      }
      const created = data as CampusEvent;
      setEvents((prev) => [created, ...prev]);
      await refreshState();
      return { ok: true };
    } catch {
      return { ok: false, error: "Error de conexión con el servidor." };
    }
  };

  const toggleFavorite = async (eventId: string) => {
    await syncAction({ action: "toggleFavorite", eventId });
  };

  const toggleRegister = async (eventId: string) => {
    await syncAction({ action: "toggleRegister", eventId });
  };

  const addQuestion = async (eventId: string, text: string) => {
    await syncAction({
      action: "addQuestion",
      eventId,
      text,
      author: currentUser?.name || "Usuario Campus",
    });
  };

  const toggleCheckIn = async (attendeeId: string) => {
    await syncAction({ action: "toggleCheckIn", attendeeId });
  };

  const promoteWaitlist = async (attendeeId: string) => {
    await syncAction({ action: "promoteWaitlist", attendeeId });
  };

  const toggleNotificationRead = async (notificationId: string) => {
    await syncAction({ action: "toggleNotificationRead", notificationId });
  };

  const markAllNotificationsRead = async () => {
    await syncAction({ action: "markAllNotificationsRead" });
  };

  const loginUser = async (payload: {
    email: string;
    password: string;
    role: "estudiante" | "organizador";
  }) => {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "login", ...payload }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.error || "No se pudo iniciar sesión." };
    }
    setCurrentUser(data.user);
    return { ok: true, role: data.user.role };
  };

  const registerUser = async (payload: {
    name: string;
    email: string;
    password: string;
    program: string;
    role: "estudiante" | "organizador";
  }) => {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "register", ...payload }),
    });
    const data = await res.json();
    if (!res.ok) {
      return {
        ok: false,
        error: data.error || "No se pudo completar el registro.",
      };
    }
    setCurrentUser(data.user);
    return { ok: true, role: data.user.role };
  };

  const logoutUser = async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "logout" }),
    });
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
