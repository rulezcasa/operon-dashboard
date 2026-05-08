"use client";

import { useEffect, useState } from "react";

import { AppointmentsView } from "../components/appointments/AppointmentsView";
import type { Appointment } from "../lib/types";

type AppointmentStatusOption = "booked" | "cancelled" | "no show";
type AppointmentApiItem = {
  appointment_id: string;
  user_phone: string;
  user_name: string;
  service_name: string;
  stylist_name: string;
  start_time: string;
  status: string;
};

export default function AppointmentsRoute() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [pendingStatusId, setPendingStatusId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updateStatus, setUpdateStatus] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadAppointments() {
      try {
        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
        const response = await fetch(`${apiBaseUrl}/appointments`);
        if (!response.ok) {
          throw new Error(`Failed to fetch appointments: ${response.status}`);
        }

        const data: AppointmentApiItem[] = await response.json();
        if (!isMounted) return;

        setAppointments(
          data.map((item) => ({
            id: item.appointment_id,
            customerPhone: item.user_phone,
            customerName: item.user_name,
            serviceName: item.service_name,
            stylistName: item.stylist_name,
            time: item.start_time,
            status: item.status,
          })),
        );
      } catch (error) {
        console.error(error);
      }
    }

    loadAppointments();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleStatusChange(
    appointmentId: string,
    status: AppointmentStatusOption,
  ) {
    setUpdateStatus(null);
    const apiBaseUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
    const previous = appointments;
    setPendingStatusId(appointmentId);
    setAppointments((current) =>
      current.map((appointment) =>
        appointment.id === appointmentId ? { ...appointment, status } : appointment,
      ),
    );

    try {
      const response = await fetch(`${apiBaseUrl}/appointments/${appointmentId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        throw new Error(`Failed to update status: ${response.status}`);
      }
    } catch (error) {
      console.error(error);
      setAppointments(previous);
      setUpdateStatus("Error updating status, please contact the systems admin");
    } finally {
      setPendingStatusId(null);
    }
  }

  async function handleDeleteAppointment(appointmentId: string) {
    const apiBaseUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
    setUpdateStatus(null);
    const previous = appointments;
    setDeletingId(appointmentId);
    setAppointments((current) =>
      current.filter((appointment) => appointment.id !== appointmentId),
    );

    try {
      const response = await fetch(`${apiBaseUrl}/appointments/${appointmentId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(`Failed to delete appointment: ${response.status}`);
      }
    } catch (error) {
      console.error(error);
      setAppointments(previous);
      setUpdateStatus("Error deleting appointment, please contact the systems admin");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-wa-bg text-wa-text">
      <AppointmentsView
        appointments={appointments}
        onStatusChange={handleStatusChange}
        onDelete={handleDeleteAppointment}
        onClearStatus={() => setUpdateStatus(null)}
        pendingStatusId={pendingStatusId}
        deletingId={deletingId}
        updateStatus={updateStatus}
      />
    </div>
  );
}
