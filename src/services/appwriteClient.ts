import { Client, Databases, Account } from "appwrite";
import { appwriteConfig } from "@/constants/appwriteConfig";

const client = new Client()
  .setEndpoint(appwriteConfig.endpoint)
  .setProject(appwriteConfig.projectId);

export const databases = new Databases(client);
export const account = new Account(client);

export { client };

type AppwriteLikeError = { code?: number; message?: string };

function readAppwriteError(error: unknown): AppwriteLikeError {
  if (typeof error === "object" && error !== null) {
    const o = error as Record<string, unknown>;
    const code = typeof o.code === "number" ? o.code : undefined;
    const message = typeof o.message === "string" ? o.message : undefined;
    return { code, message };
  }
  return {};
}

export const appwriteHelpers = {
  handleAppwriteError: (error: unknown) => {
    console.error("Appwrite error:", error);
    const { code, message } = readAppwriteError(error);

    if (code === 401) {
      return new Error("Не авторизован");
    }

    if (code === 403) {
      return new Error("Нет доступа");
    }

    if (code === 404) {
      return new Error("Не найдено");
    }

    if (code === 409) {
      return new Error("Конфликт данных");
    }

    if (message) {
      return new Error(message);
    }

    return new Error("Произошла ошибка");
  },

  checkHealth: async () => {
    try {
      await account.get();
      return true;
    } catch (error: unknown) {
      const { code } = readAppwriteError(error);
      if (code === 401) {
        try {
          const c = client as unknown as { call: (m: string, p: string) => Promise<unknown> };
          await c.call("GET", "/health");
          return true;
        } catch (healthError: unknown) {
          console.error("Appwrite health check failed:", healthError);
          return false;
        }
      }
      console.error("Appwrite health check failed:", error);
      return false;
    }
  },
};

export default client;
