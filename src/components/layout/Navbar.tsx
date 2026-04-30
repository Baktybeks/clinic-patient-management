"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { authApi } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const clearUser = useAuthStore((s) => s.clearUser);

  useEffect(() => {
    if (user) return;
    void authApi.getCurrentUser().then((u) => {
      if (u) setUser(u);
    });
  }, [user, setUser]);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      /* сессии может уже не быть */
    }
    clearUser();
    router.push("/login");
    router.refresh();
  };

  const links = [
    { name: "Дашборд", href: "/dashboard" },
    { name: "Пациенты", href: "/patients" },
    { name: "Расписание", href: "/schedule" },
    { name: "Приемы", href: "/appointments" },
  ];

  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/dashboard" className="font-semibold text-gray-900">
            Clinic PMS
          </Link>
          <div className="flex flex-wrap gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded px-3 py-1 text-sm ${
                  pathname === link.href ? "bg-blue-600 text-white" : "bg-gray-100"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          {user ? (
            <>
              <span className="hidden text-gray-600 sm:inline" title={user.email}>
                {user.name}
              </span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="rounded bg-gray-200 px-3 py-1 text-gray-800 hover:bg-gray-300"
              >
                Выйти
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className={`rounded px-3 py-1 ${
                pathname === "/login" ? "bg-blue-600 text-white" : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              Войти
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
