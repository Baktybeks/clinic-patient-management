import { Account, ID, Query } from "appwrite";
import { appwriteConfig } from "@/constants/appwriteConfig";
import { databases, client } from "./appwriteClient";
import { User, UserRole } from "@/types";

const account = new Account(client);
const { databaseId, collections } = appwriteConfig;

export const authApi = {
  async getCurrentUser(): Promise<User | null> {
    try {
      const session = await account.get();
      const users = await databases.listDocuments(databaseId, collections.users, [
        Query.equal("email", session.email),
      ]);
      return (users.documents[0] as unknown as User) || null;
    } catch {
      return null;
    }
  },

  async login(email: string, password: string): Promise<User> {
    try {
      await account.deleteSession("current");
    } catch {}
    await account.createEmailPasswordSession(email, password);
    const user = await this.getCurrentUser();
    if (!user) throw new Error("Пользователь не найден.");
    return user;
  },

  async register(name: string, email: string, password: string, role: UserRole) {
    const authUser = await account.create(ID.unique(), email, password, name);
    return databases.createDocument(databaseId, collections.users, authUser.$id, {
      name,
      email,
      role,
      isActive: true,
      createdAt: new Date().toISOString(),
    });
  },

  async logout() {
    await account.deleteSession("current");
  },
};
