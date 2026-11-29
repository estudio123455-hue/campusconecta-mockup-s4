const API_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3001";

export const TOKEN_STORAGE_KEY = "cc_token";

export interface BackendUserProfile {
  id?: string;
  sub?: string;
  name?: string;
  email: string;
  program?: string;
  role?: "estudiante" | "organizador";
}

export interface CreateEventInput {
  title: string;
  description?: string;
  date?: string;
  location?: string;
}

export interface BackendEvent {
  id?: string | number;
  title?: string;
  description?: string;
  date?: string;
  location?: string;
  [key: string]: unknown;
}

export interface BackendStatePayload {
  events?: unknown[];
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function backendFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: init.cache ?? "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as {
      message?: string | string[];
      error?: string;
    };
    const msg = Array.isArray(errorData.message)
      ? errorData.message.join(", ")
      : errorData.message || errorData.error || `Error ${res.status}`;
    throw new Error(msg);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  if (!text) {
    return undefined as T;
  }
  return JSON.parse(text) as T;
}

export async function loginRequest(email: string, password: string) {
  const data = await backendFetch<{
    access_token: string;
    user?: BackendUserProfile;
  }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: email.trim(), password }),
  });

  if (data?.access_token) {
    setAuthToken(data.access_token);
  }
  return data;
}

export async function registerRequest(payload: {
  name: string;
  email: string;
  password: string;
  program?: string;
  role?: "estudiante" | "organizador";
}) {
  const cleanEmail = payload.email.trim();
  const cleanName = payload.name.trim();

  const data = await backendFetch<
    { access_token?: string; user?: BackendUserProfile } &
      Partial<BackendUserProfile>
  >("/users/register", {
    method: "POST",
    body: JSON.stringify({
      name: cleanName,
      email: cleanEmail,
      password: payload.password,
    }),
  });

  if (data?.access_token) {
    setAuthToken(data.access_token);
    return data;
  }

  try {
    const loginData = await loginRequest(cleanEmail, payload.password);
    return {
      access_token: loginData.access_token,
      user: loginData.user ?? data?.user ?? (data?.email ? data : undefined),
    };
  } catch {
    return data;
  }
}

export function getProfileRequest() {
  return backendFetch<BackendUserProfile>("/users/profile", {
    method: "GET",
  });
}

export function getEventsRequest() {
  return backendFetch<BackendEvent[]>("/events", {
    method: "GET",
  });
}

export function createEventRequest(payload: CreateEventInput) {
  const cleanPayload: CreateEventInput = {
    title: payload.title.trim(),
    ...(payload.description?.trim()
      ? { description: payload.description.trim() }
      : {}),
    ...(payload.date?.trim() ? { date: payload.date.trim() } : {}),
    ...(payload.location?.trim() ? { location: payload.location.trim() } : {}),
  };

  return backendFetch<BackendEvent>("/events", {
    method: "POST",
    body: JSON.stringify(cleanPayload),
  });
}

export function getStateRequest() {
  return backendFetch<BackendStatePayload>("/state", {
    method: "GET",
  });
}

export function updateStateRequest(payload: BackendStatePayload) {
  return backendFetch<BackendStatePayload>("/state", {
    method: "PUT",
    body: JSON.stringify({ events: payload.events ?? [] }),
  });
}
