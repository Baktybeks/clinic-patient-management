import { ID } from "appwrite";
import { appwriteConfig } from "@/constants/appwriteConfig";
import { databases } from "./appwriteClient";
import { Doctor } from "@/types";

const { databaseId, collections } = appwriteConfig;

export const doctorsService = {
  list: async (): Promise<Doctor[]> => {
    const result = await databases.listDocuments(databaseId, collections.doctors);
    return result.documents as unknown as Doctor[];
  },
  create: async (payload: Omit<Doctor, "$id">) =>
    databases.createDocument(databaseId, collections.doctors, ID.unique(), payload),
};
