"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Navbar() {
  const pathname = usePathname();

  const links = [
    { name: "Дашборд", href: "/dashboard" },
    { name: "Пациенты", href: "/patients" },
    { name: "Расписание", href: "/schedule" },
    { name: "Приемы", href: "/appointments" },
  ];

  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-4 p-4">
        <div className="font-semibold">Clinic PMS</div>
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
    </nav>
  );
}
