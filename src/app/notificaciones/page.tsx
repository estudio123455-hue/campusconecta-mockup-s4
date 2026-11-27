"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Calendar,
  CheckCheck,
  CheckCircle2,
  Heart,
  QrCode,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function NotificationsPage() {
  const {
    locale,
    currentUser,
    notifications,
    toggleNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const userNotifications = currentUser
    ? notifications.filter((n) => n.userEmail === currentUser.email)
    : [];

  const unreadCount = userNotifications.filter((n) => !n.read).length;
  const visibleItems =
    filter === "unread"
      ? userNotifications.filter((n) => !n.read)
      : userNotifications;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            <Bell className="h-6 w-6 text-[#1D4ED8]" aria-hidden="true" />
            <span>
              {locale === "es"
                ? "Notificaciones y recordatorios"
                : "Notifications and reminders"}
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {locale === "es"
              ? "Mantente al día con tus inscripciones, favoritos y eventos publicados."
              : "Stay up to date with your registrations, favorites, and published events."}
          </p>
        </div>

        {userNotifications.length > 0 && (
          <button
            type="button"
            onClick={() => markAllNotificationsRead()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <CheckCheck
              className="h-4 w-4 text-[#1D4ED8]"
              aria-hidden="true"
            />
            <span>
              {locale === "es"
                ? "Marcar todas como leídas"
                : "Mark all as read"}
            </span>
          </button>
        )}
      </div>

      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition ${
            filter === "all"
              ? "bg-[#1D4ED8] text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          {locale === "es"
            ? `Todas (${userNotifications.length})`
            : `All (${userNotifications.length})`}
        </button>
        <button
          type="button"
          onClick={() => setFilter("unread")}
          className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition ${
            filter === "unread"
              ? "bg-[#1D4ED8] text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          {locale === "es"
            ? `Sin leer (${unreadCount})`
            : `Unread (${unreadCount})`}
        </button>
      </div>

      {!currentUser ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">
            {locale === "es"
              ? "Inicia sesión para ver tus notificaciones y actividad real."
              : "Sign in to view your notifications and real activity."}
          </p>
          <Link
            href="/login"
            className="mt-4 inline-flex min-h-[40px] items-center rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF]"
          >
            {locale === "es" ? "Ir a iniciar sesión" : "Go to sign in"}
          </Link>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            {locale === "es"
              ? "Aún no tienes notificaciones registradas."
              : "You have no notifications yet."}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {locale === "es"
              ? "Cuando publiques un evento, lo guardes en favoritos o te inscribas, aparecerá aquí."
              : "When you publish, bookmark, or register for an event, it will appear here."}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${
                item.read
                  ? "border-slate-200 bg-white"
                  : "border-blue-200 bg-blue-50/40"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#1D4ED8] shadow-2xs">
                  {item.type === "registration" ? (
                    <CheckCircle2
                      className="h-5 w-5 text-emerald-600"
                      aria-hidden="true"
                    />
                  ) : item.type === "favorite" ? (
                    <Heart
                      className="h-5 w-5 text-rose-500"
                      aria-hidden="true"
                    />
                  ) : (
                    <Calendar
                      className="h-5 w-5 text-[#1D4ED8]"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900">
                      {locale === "es" ? item.titleEs : item.titleEn}
                    </h2>
                    {!item.read && (
                      <span className="rounded-full bg-[#1D4ED8] px-2 py-0.5 text-[10px] font-bold text-white">
                        {locale === "es" ? "Nueva" : "New"}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {locale === "es" ? item.bodyEs : item.bodyEn}
                  </p>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    {new Date(item.createdAt).toLocaleString(
                      locale === "es" ? "es-CO" : "en-US"
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <Link
                  href={item.href}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#1D4ED8] hover:bg-slate-50"
                >
                  {item.type === "registration" && (
                    <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {locale === "es" ? item.actionLabelEs : item.actionLabelEn}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleNotificationRead(item.id)}
                  className="min-h-[38px] text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  {item.read
                    ? locale === "es"
                      ? "Marcar sin leer"
                      : "Mark unread"
                    : locale === "es"
                      ? "Marcar leída"
                      : "Mark read"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
