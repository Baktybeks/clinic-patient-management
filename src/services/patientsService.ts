import { ID } from "appwrite";
import { appwriteConfig } from "@/constants/appwriteConfig";
import { databases } from "./appwriteClient";
import { Patient } from "@/types";

const { databaseId, collections } = appwriteConfig;

export const patientsService = {
  list: async (): Promise<Patient[]> => {
    const result = await databases.listDocuments(databaseId, collections.patients);
    return result.documents as unknown as Patient[];
  },
  create: async (payload: Omit<Patient, "$id">) =>
    databases.createDocument(databaseId, collections.patients, ID.unique(), payload),
  update: async (id: string, payload: Partial<Patient>) =>
    databases.updateDocument(databaseId, collections.patients, id, payload),
  remove: async (id: string) =>
    databases.deleteDocument(databaseId, collections.patients, id),
};
