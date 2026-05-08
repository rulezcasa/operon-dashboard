"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import type { Appointment } from "../../lib/types";
import { HamburgerMenu } from "../common/HamburgerMenu";

interface AppointmentsViewProps {
  appointments: Appointment[];
  onStatusChange: (appointmentId: string, status: AppointmentStatusOption) => void;
  onDelete: (appointmentId: string) => void;
  onClearStatus: () => void;
  pendingStatusId?: string | null;
  deletingId?: string | null;
  updateStatus?: string | null;
}

const STATUS_STYLES: Record<string, string> = {
  booked: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  confirmed: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  pending: "bg-amber-100 text-amber-800 ring-amber-200",
  completed: "bg-slate-100 text-slate-700 ring-slate-200",
  cancelled: "bg-rose-100 text-rose-800 ring-rose-200",
  "no show": "bg-zinc-200 text-zinc-700 ring-zinc-300",
  "no-show": "bg-zinc-200 text-zinc-700 ring-zinc-300",
};

const DEFAULT_STATUS_STYLE = "bg-slate-100 text-slate-700 ring-slate-200";
const STATUS_OPTIONS: AppointmentStatusOption[] = ["booked", "cancelled", "no show"];

export function AppointmentsView({
  appointments,
  onStatusChange,
  onDelete,
  onClearStatus,
  pendingStatusId,
  deletingId,
  updateStatus,
}: AppointmentsViewProps) {
  const [query, setQuery] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return appointments;
    return appointments.filter((appointment) => {
      return (
        appointment.id.toLowerCase().includes(term) ||
        appointment.customerPhone.toLowerCase().includes(term) ||
        appointment.customerName.toLowerCase().includes(term) ||
        appointment.serviceName.toLowerCase().includes(term) ||
        appointment.stylistName.toLowerCase().includes(term)
      );
    });
  }, [appointments, query]);

  return (
    <section className="relative flex h-full w-full min-w-0 flex-col bg-wa-panel">
      <header className="flex w-full items-center justify-between gap-3 border-b border-wa-divider bg-wa-panel-header/80 px-3 py-2 sm:px-4 lg:px-6">
        <HamburgerMenu />
        <span className="hidden text-xs text-wa-text-secondary sm:inline">
          {filtered.length} of {appointments.length} appointments
        </span>
      </header>

      <div className="mx-auto flex h-full w-full max-w-[1560px] min-w-0 flex-1 flex-col px-3 py-3 sm:px-4 lg:px-6">
        <div className="mb-3 flex items-center justify-start rounded-xl border border-wa-divider bg-wa-panel-header/60 px-3 py-2 sm:px-4">
          <label className="relative block w-full max-w-md">
            <span className="sr-only">Search appointments</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-wa-text-secondary" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by appointment, phone, customer, service, stylist..."
              className="h-9 w-full rounded-md border border-wa-divider bg-wa-panel px-3 pl-8 pr-3 text-xs text-wa-text placeholder:text-wa-text-secondary focus:border-wa-accent focus:outline-none focus:ring-2 focus:ring-wa-accent/30 sm:text-sm"
            />
          </label>
        </div>

        <div className="wa-scroll min-h-0 flex-1 overflow-auto rounded-xl border border-wa-divider bg-wa-panel">
        {updateStatus ? (
          <div className="px-4 pt-4 sm:px-6">
            <div
              role="alert"
              className="flex items-start justify-between gap-3 rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-800"
            >
              <p>{updateStatus}</p>
              <button
                type="button"
                onClick={onClearStatus}
                className="shrink-0 rounded px-1.5 py-0.5 font-medium text-rose-700 transition hover:bg-rose-100"
                aria-label="Close error message"
              >
                x
              </button>
            </div>
          </div>
        ) : null}
        {filtered.length === 0 ? (
          <p className="px-4 py-12 text-center text-sm text-wa-text-secondary">
            No appointments match your search.
          </p>
        ) : (
          <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
            <thead className="sticky top-0 z-10 bg-wa-panel-header text-xs uppercase tracking-wide text-wa-text-secondary">
              <tr>
                <th className="border-b border-wa-divider px-4 py-3 font-semibold sm:px-6">
                  Appointment ID
                </th>
                <th className="border-b border-wa-divider px-4 py-3 font-semibold sm:px-6">
                  Customer phone
                </th>
                <th className="border-b border-wa-divider px-4 py-3 font-semibold sm:px-6">
                  Customer name
                </th>
                <th className="border-b border-wa-divider px-4 py-3 font-semibold sm:px-6">
                  Service
                </th>
                <th className="border-b border-wa-divider px-4 py-3 font-semibold sm:px-6">
                  Stylist
                </th>
                <th className="border-b border-wa-divider px-4 py-3 font-semibold sm:px-6">
                  Time
                </th>
                <th className="border-b border-wa-divider px-4 py-3 font-semibold sm:px-6">
                  Status
                </th>
                <th className="border-b border-wa-divider px-4 py-3 font-semibold sm:px-6">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wa-divider/60 text-wa-text">
              {filtered.map((appointment) => (
                <tr
                  key={appointment.id}
                  className="transition-colors hover:bg-wa-panel-hover"
                >
                  <td className="px-4 py-3 font-mono text-xs text-wa-text sm:px-6 sm:text-sm">
                    {appointment.id}
                  </td>
                  <td className="px-4 py-3 text-wa-text-secondary sm:px-6">
                    {appointment.customerPhone}
                  </td>
                  <td className="px-4 py-3 font-medium sm:px-6">
                    {appointment.customerName}
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    {appointment.serviceName}
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    {appointment.stylistName}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-wa-text-secondary sm:px-6">
                    {appointment.time}
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <select
                      value={appointment.status}
                      disabled={pendingStatusId === appointment.id}
                      onChange={(event) =>
                        onStatusChange(
                          appointment.id,
                          event.target.value as AppointmentStatusOption,
                        )
                      }
                      className={`rounded-full border border-transparent px-3 py-1 text-xs font-medium capitalize ring-1 ring-inset focus:outline-none focus:ring-2 focus:ring-wa-accent/30 disabled:cursor-not-allowed disabled:opacity-70 ${
                        STATUS_STYLES[appointment.status] ?? DEFAULT_STATUS_STYLE
                      }`}
                    >
                      {STATUS_OPTIONS.map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {statusOption}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <button
                      type="button"
                      disabled={deletingId === appointment.id}
                      onClick={() => setPendingDeleteId(appointment.id)}
                      className="rounded-md border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        </div>
      </div>
      {pendingDeleteId ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/45 px-4">
          <div className="w-full max-w-md rounded-xl border border-wa-divider bg-wa-panel p-4 shadow-xl sm:p-5">
            <div className="mb-3 flex items-start justify-between gap-3">
              <h2 className="text-base font-semibold text-wa-text">Delete appointment?</h2>
              <button
                type="button"
                onClick={() => setPendingDeleteId(null)}
                className="rounded px-1.5 py-0.5 text-sm font-medium text-wa-text-secondary transition hover:bg-wa-panel-hover"
                aria-label="Close delete confirmation"
              >
                x
              </button>
            </div>
            <p className="text-sm text-wa-text-secondary">
              Are you sure you want to delete this appointment? This action cannot be undone.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDeleteId(null)}
                className="rounded-md border border-wa-divider bg-wa-panel-hover px-3 py-1.5 text-sm font-medium text-wa-text transition hover:bg-wa-panel"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(pendingDeleteId);
                  setPendingDeleteId(null);
                }}
                className="rounded-md border border-rose-300 bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-700 transition hover:bg-rose-100"
              >
                Confirm delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

type AppointmentStatusOption = "booked" | "cancelled" | "no show";
