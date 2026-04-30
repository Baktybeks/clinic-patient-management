import { ID } from "appwrite";
import { appwriteConfig } from "@/constants/appwriteConfig";
import { databases } from "./appwriteClient";
import { Schedule } from "@/types";

const { databaseId, collections } = appwriteConfig;

export const scheduleService = {
  list: async (): Promise<Schedule[]> => {
    const result = await databases.listDocuments(databaseId, collections.schedules);
    return result.documents as unknown as Schedule[];
  },
  create: async (payload: Omit<Schedule, "$id">) =>
    databases.createDocument(databaseId, collections.schedules, ID.unique(), payload),
};
