import { ID } from "appwrite";
import { appwriteConfig } from "@/constants/appwriteConfig";
import { databases } from "./appwriteClient";
import { Appointment, AppointmentStatus } from "@/types";

const { databaseId, collections } = appwriteConfig;

export const appointmentsService = {
  list: async (): Promise<Appointment[]> => {
    const result = await databases.listDocuments(
      databaseId,
      collections.appointments
    );
    return result.documents as unknown as Appointment[];
  },
  create: async (payload: Omit<Appointment, "$id">) =>
    databases.createDocument(
      databaseId,
      collections.appointments,
      ID.unique(),
      payload
    ),
  updateStatus: async (id: string, status: AppointmentStatus) =>
    databases.updateDocument(databaseId, collections.appointments, id, { status }),
};
