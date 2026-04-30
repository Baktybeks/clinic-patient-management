import { DashboardStats } from "@/types";
import { appointmentsService } from "./appointmentsService";
import { doctorsService } from "./doctorsService";
import { patientsService } from "./patientsService";

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    const [patients, doctors, appointments] = await Promise.all([
      patientsService.list(),
      doctorsService.list(),
      appointmentsService.list(),
    ]);

    const today = new Date().toDateString();
    return {
      totalPatients: patients.length,
      totalDoctors: doctors.length,
      totalAppointments: appointments.length,
      todayAppointments: appointments.filter(
        (a) => new Date(a.appointmentDateTime).toDateString() === today
      ).length,
      completedAppointments: appointments.filter((a) => a.status === "completed")
        .length,
    };
  },
};
