"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, LogOut, UserPlus } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function LoginPage() {
  const router = useRouter();
  const { locale, currentUser, loginUser, registerUser, logoutUser } = useApp();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [program, setProgram] = useState("Ingeniería de Sistemas");
  const [email, setEmail] = useState("ana.cortes@uniandes.edu.co");
  const [password, setPassword] = useState("Password123!");
  const [role, setRole] = useState<"estudiante" | "organizador">("estudiante");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    const result =
      mode === "login"
        ? await loginUser({ email, password, role })
        : await registerUser({ name, email, password, program, role });

    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.error || "Error en la operación.");
      return;
    }

    router.push(result.role === "organizador" ? "/organizador/crear" : "/");
  };

  const handleLogout = async () => {
    await logoutUser();
    setEmail("");
    setPassword("");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#1D4ED8]">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
            <span className="text-lg font-extrabold text-[#1E3A8A]">
              campus<span className="text-[#1D4ED8]">conecta</span>
            </span>
          </div>

          {currentUser && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === "es" ? "Salir" : "Sign out"}</span>
            </button>
          )}
        </div>

        {currentUser && (
          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs text-slate-800">
            {locale === "es" ? "Sesión activa:" : "Signed in as:"}{" "}
            <strong>{currentUser.name}</strong> ({currentUser.role})
          </div>
        )}

        <div
          role="tablist"
          aria-label="Autenticación"
          className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-bold"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => {
              setMode("login");
              setErrorMsg(null);
            }}
            className={`min-h-[40px] rounded-lg transition focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
              mode === "login"
                ? "bg-white text-[#1D4ED8] shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {locale === "es" ? "Iniciar sesión" : "Sign in"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            onClick={() => {
              setMode("register");
              setErrorMsg(null);
            }}
            className={`min-h-[40px] rounded-lg transition focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
              mode === "register"
                ? "bg-white text-[#1D4ED8] shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {locale === "es" ? "Registrarse" : "Register"}
          </button>
        </div>

        <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
          {mode === "login"
            ? locale === "es"
              ? "Ingreso institucional"
              : "Institutional Sign In"
            : locale === "es"
              ? "Crear cuenta universitaria"
              : "Create university account"}
        </h1>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-bold text-slate-800"
                >
                  {locale === "es" ? "Nombre completo" : "Full name"}
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Laura Gómez"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-program"
                  className="block text-xs font-bold text-slate-800"
                >
                  {locale === "es"
                    ? "Programa o facultad"
                    : "Academic program"}
                </label>
                <input
                  id="auth-program"
                  type="text"
                  required
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-bold text-slate-800"
            >
              {locale === "es" ? "Correo institucional" : "University email"}
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@uniandes.edu.co"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-bold text-slate-800"
            >
              {locale === "es" ? "Contraseña" : "Password"}
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label
              htmlFor="auth-role"
              className="block text-xs font-bold text-slate-800"
            >
              {locale === "es" ? "Rol" : "Role"}
            </label>
            <select
              id="auth-role"
              value={role}
              onChange={(e) =>
                setRole(
                  e.target.value === "organizador"
                    ? "organizador"
                    : "estudiante"
                )
              }
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="estudiante">
                {locale === "es" ? "Estudiante" : "Student"}
              </option>
              <option value="organizador">
                {locale === "es" ? "Organizador" : "Organizer"}
              </option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white transition hover:bg-[#1E40AF] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {mode === "register" && (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {submitting
                ? locale === "es"
                  ? "Procesando..."
                  : "Processing..."
                : mode === "login"
                  ? locale === "es"
                    ? "Iniciar sesión"
                    : "Sign in"
                  : locale === "es"
                    ? "Crear cuenta"
                    : "Create account"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
