"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Eye, GraduationCap } from "lucide-react";
import { useApp } from "@/context/AppContext";

function NavbarContent() {
  const pathname = usePathname();
  const {
    locale,
    setLocale,
    t,
    currentUser,
    highContrast,
    setHighContrast,
    largeText,
    setLargeText,
  } = useApp();
  const [openA11y, setOpenA11y] = useState(false);

  if (pathname?.endsWith("/ticket")) {
    return null;
  }

  const avatarInitials = currentUser?.name
    ? currentUser.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("")
    : "?";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1D4ED8] text-white">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-bold text-[#1E3A8A]">
              campus<span className="text-[#1D4ED8]">conecta</span>
            </span>
            <span className="hidden text-[10px] font-medium tracking-wider text-slate-500 sm:block">
              {t.brandTagline}
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-6 md:flex"
        >
          <Link
            href="/"
            className={`min-h-[44px] inline-flex items-center border-b-2 px-1 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
              pathname === "/"
                ? "border-[#1D4ED8] text-[#1D4ED8]"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.explore}
          </Link>
          <Link
            href="/mi-agenda"
            className={`min-h-[44px] inline-flex items-center border-b-2 px-1 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
              pathname === "/mi-agenda"
                ? "border-[#1D4ED8] text-[#1D4ED8]"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.mySchedule}
          </Link>
        </nav>

        <div className="relative flex items-center gap-2 sm:gap-3">
          <Link
            href="/organizador/crear"
            className="hidden min-h-[44px] items-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#2563EB] sm:inline-flex"
          >
            {t.organizerMode}
          </Link>

          <div
            role="group"
            aria-label="Selector de idioma"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => setLocale("es")}
              className={`min-h-[36px] min-w-[36px] rounded-md px-2 transition focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                locale === "es"
                  ? "bg-[#1D4ED8] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`min-h-[36px] min-w-[36px] rounded-md px-2 transition focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                locale === "en"
                  ? "bg-[#1D4ED8] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => setOpenA11y((prev) => !prev)}
            aria-label={t.accessibilityLabel}
            aria-expanded={openA11y}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </button>

          <Link
            href="/notificaciones"
            aria-label="Notificaciones"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            href="/perfil"
            aria-label={currentUser?.name || "Perfil de usuario"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1D4ED8] text-xs font-bold text-white hover:bg-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {avatarInitials}
          </Link>

          {openA11y && (
            <div className="absolute right-0 top-14 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.accessibilityLabel} (WCAG 2.1)
              </p>
              <label className="mb-2 flex cursor-pointer items-center justify-between text-sm text-slate-800">
                <span>{t.highContrast}</span>
                <input
                  type="checkbox"
                  checked={highContrast}
                  onChange={(e) => setHighContrast(e.target.checked)}
                  className="h-4 w-4 accent-[#1D4ED8]"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between text-sm text-slate-800">
                <span>{t.largeText}</span>
                <input
                  type="checkbox"
                  checked={largeText}
                  onChange={(e) => setLargeText(e.target.checked)}
                  className="h-4 w-4 accent-[#1D4ED8]"
                />
              </label>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 h-16 border-b border-slate-200 bg-white" />
      }
    >
      <NavbarContent />
    </Suspense>
  );
}
