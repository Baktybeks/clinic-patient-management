export type UserRole = "ADMIN" | "DOCTOR" | "REGISTRAR";
export type AppointmentStatus =
  | "scheduled"
  | "completed"
  | "cancelled"
  | "rescheduled";

export interface User {
  $id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  phone?: string;
  createdAt: string;
}

export interface Patient {
  $id: string;
  fullName: string;
  birthDate: string;
  gender: "male" | "female";
  phone: string;
  policyNumber: string;
  notes?: string;
  createdAt: string;
}

export interface Doctor {
  $id: string;
  userId: string;
  fullName: string;
  specialization: string;
  cabinet: string;
  isActive: boolean;
}

export interface Schedule {
  $id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
  isAvailable: boolean;
}

export interface Appointment {
  $id: string;
  patientId: string;
  doctorId: string;
  appointmentDateTime: string;
  status: AppointmentStatus;
  reason: string;
  notes?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  totalAppointments: number;
  todayAppointments: number;
  completedAppointments: number;
}
