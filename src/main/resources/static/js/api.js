// ---------------------------------------------------------------------------
// API client for the Hostel Management Spring Boot backend:
//   /api/students  /api/payments  /api/rooms  /api/settings
// Handles fetch(), X-XSRF-TOKEN CSRF header, JSON parsing, 401 redirects,
// and cookie lookup. Contains no DOM or UI logic.
// ---------------------------------------------------------------------------

export const API = {
  students: "/api/students",
  payments: "/api/payments",
  rooms: "/api/rooms",
  fee: "/api/settings/standard-monthly-fee",
};

// ------------------------------------------------------------------ HTTP

export async function apiRequest(url, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const headers = { Accept: "application/json", ...(options.headers || {}) };
  if (method !== "GET" && method !== "HEAD") {
    const csrfToken = getCookie("XSRF-TOKEN");
    if (csrfToken) headers["X-XSRF-TOKEN"] = decodeURIComponent(csrfToken);
  }
  const response = await fetch(url, { ...options, headers });

  // Session expired: the server answers 401 (or redirects to the HTML login page).
  if (
    response.status === 401 ||
    (response.redirected && response.url.includes("/login"))
  ) {
    window.location.href = "/login";
    throw new Error("Session expired. Redirecting to login...");
  }

  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const fallback =
      response.status === 403
        ? "Security token missing or expired. Refresh the page and try again."
        : `Request failed (${response.status})`;
    const error = new Error(body?.message || fallback);
    error.status = response.status;
    error.fieldErrors = body?.fieldErrors || {};
    throw error;
  }
  return body;
}
export function getCookie(name) {
  const prefix = `${name}=`;
  const row = document.cookie
    .split("; ")
    .find((item) => item.startsWith(prefix));
  return row ? row.substring(prefix.length) : undefined;
}
