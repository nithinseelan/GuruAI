import { supabase } from "@/integrations/supabase/client";

let API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";
// Defensive fallback: if API_BASE points to 3000 but app runs on 8080, prefer 8000
try {
  const isLocalhost = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
  const on8080 = window.location.port === "8080";
  if (isLocalhost && on8080 && /localhost:3000\b/.test(API_BASE)) {
    // eslint-disable-next-line no-console
    console.warn("[api] Overriding API_BASE from 3000 to 8000 for local dev", { prev: API_BASE });
    API_BASE = "http://localhost:8000";
  }
} catch {}

// Debug: log API base once at module load
// eslint-disable-next-line no-console
console.debug("[api] API_BASE:", API_BASE);

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  // Get current session access token to forward to backend for RLS
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options?.headers as Record<string, string> | undefined),
  };
  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  const resp = await fetch(`${API_BASE}${path}`, {
    headers,
    ...options,
  });

  if (!resp.ok) {
    let detail = "Request failed";
    try {
      const body = await resp.json();
      if (body?.detail) detail = body.detail;
    } catch {}
    // eslint-disable-next-line no-console
    console.error("[api] Request failed", { url: `${API_BASE}${path}`, status: resp.status, detail });
    throw new Error(detail);
  }

  // No content
  if (resp.status === 204) return undefined as unknown as T;

  return (await resp.json()) as T;
}

// Sessions API
export interface SessionOut {
  id: string;
  title: string;
  class_id: string | null;
  status: "draft" | "recording" | "completed";
  created_at: string;
}

export async function createSession(payload: {
  user_id: string;
  title: string;
  class_id?: string | null;
  status?: "draft" | "recording" | "completed";
}): Promise<SessionOut> {
  return request<SessionOut>(`/api/sessions`, {
    method: "POST",
    body: JSON.stringify({ status: "draft", ...payload }),
  });
}

export async function getSession(id: string): Promise<SessionOut> {
  return request<SessionOut>(`/api/sessions/${id}`);
}

export async function updateSessionStatus(
  id: string,
  status: "draft" | "recording" | "completed",
  extra?: Record<string, unknown>
): Promise<SessionOut> {
  return request<SessionOut>(`/api/sessions/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, ...(extra ? { extra } : {}) }),
  });
}

export async function addSessionFeedback(
  id: string,
  feedback: { overall_score?: number; feedback_text?: string }
): Promise<{ ok: boolean; id: string }> {
  return request<{ ok: boolean; id: string }>(`/api/sessions/${id}/feedback`, {
    method: "POST",
    body: JSON.stringify(feedback),
  });
}

export const api = {
  createSession,
  getSession,
  updateSessionStatus,
  addSessionFeedback,
};
