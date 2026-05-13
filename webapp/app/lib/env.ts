/**
 * Central place for API origins. Edit the defaults below for local dev.
 * Optional overrides: `NEXT_PUBLIC_DASHBOARD_API_BASE_URL`, `NEXT_PUBLIC_AUTOMATION_API_BASE_URL`
 * (and legacy `NEXT_PUBLIC_API_BASE_URL` for the dashboard).
 */

const DEFAULT_DASHBOARD_API_BASE_URL = "http://localhost:8001";
const DEFAULT_AUTOMATION_API_BASE_URL = "http://localhost:8000";

function joinBaseAndPath(base: string, path: string): string {
  const b = base.replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${b}${p}`;
}

/**
 * Dashboard FastAPI — REST only:
 * `GET /chats`, `GET /chats/{id}/messages`, appointments, etc.
 */
export function getDashboardApiBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_DASHBOARD_API_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
    DEFAULT_DASHBOARD_API_BASE_URL
  );
}

/** Absolute URL for a dashboard API path (e.g. `/chats`, `/appointments`). */
export function dashboardApiUrl(path: string): string {
  return joinBaseAndPath(getDashboardApiBaseUrl(), path);
}

/**
 * Automation API — same host serves SSE (`EventSource` on `/stream/all` and `/stream/{chat_id}`)
 * and REST routes such as `/dashboard/takeover`, `/dashboard/send_message`.
 */
export function getAutomationApiBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_AUTOMATION_API_BASE_URL?.trim() ||
    DEFAULT_AUTOMATION_API_BASE_URL
  );
}

/** Absolute URL for an automation API path (REST, SSE, etc.). */
export function automationApiUrl(path: string): string {
  return joinBaseAndPath(getAutomationApiBaseUrl(), path);
}

/** Absolute URL for an automation streaming path (alias of `automationApiUrl`). */
export function automationStreamingUrl(path: string): string {
  return automationApiUrl(path);
}
