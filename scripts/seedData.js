const { Client, Databases, ID } = require("node-appwrite");
require("dotenv").config({ path: ".env.local" });

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || "https://cloud.appwrite.io/v1")
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);
const databases = new Databases(client);
const databaseId = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;

const c = {
  users: process.env.NEXT_PUBLIC_USERS_COLLECTION_ID || "users",
  patients: process.env.NEXT_PUBLIC_PATIENTS_COLLECTION_ID || "patients",
  doctors: process.env.NEXT_PUBLIC_DOCTORS_COLLECTION_ID || "doctors",
  schedules: process.env.NEXT_PUBLIC_SCHEDULES_COLLECTION_ID || "schedules",
  appointments: process.env.NEXT_PUBLIC_APPOINTMENTS_COLLECTION_ID || "appointments",
};

async function run() {
  const admin = await databases.createDocument(databaseId, c.users, ID.unique(), {
    name: "Главврач",
    email: "admin@clinic.local",
    role: "ADMIN",
    isActive: true,
    phone: "+70000000001",
    createdAt: new Date().toISOString(),
  });

  const doctorUser = await databases.createDocument(databaseId, c.users, ID.unique(), {
    name: "Иван Иванов",
    email: "doctor@clinic.local",
    role: "DOCTOR",
    isActive: true,
    phone: "+70000000002",
    createdAt: new Date().toISOString(),
  });

  const patient = await databases.createDocument(databaseId, c.patients, ID.unique(), {
    fullName: "Петров Петр",
    birthDate: new Date("1990-01-01").toISOString(),
    gender: "male",
    phone: "+70000000003",
    policyNumber: "POL-100500",
    notes: "Первичный осмотр",
    createdAt: new Date().toISOString(),
  });

  const doctor = await databases.createDocument(databaseId, c.doctors, ID.unique(), {
    userId: doctorUser.$id,
    fullName: "Иван Иванов",
    specialization: "Терапевт",
    cabinet: "101",
    isActive: true,
  });

  await databases.createDocument(databaseId, c.schedules, ID.unique(), {
    doctorId: doctor.$id,
    date: new Date().toISOString(),
    startTime: "09:00",
    endTime: "17:00",
    slotDuration: 20,
    isAvailable: true,
  });

  await databases.createDocument(databaseId, c.appointments, ID.unique(), {
    patientId: patient.$id,
    doctorId: doctor.$id,
    appointmentDateTime: new Date().toISOString(),
    status: "scheduled",
    reason: "Плановый прием",
    notes: "",
    createdAt: new Date().toISOString(),
  });

  console.log("Seed completed. Admin:", admin.$id);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
