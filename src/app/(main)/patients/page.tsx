"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { patientsService } from "@/services/patientsService";
import { authApi } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";

function appwriteErrorMessage(err: unknown): string {
  if (err && typeof err === "object") {
    const code = (err as { code?: number }).code;
    if (code === 401) return "Сессия истекла или вы не вошли. Откройте страницу входа.";
    if (code === 403) return "Нет прав на создание записи. Проверьте правила коллекции в Appwrite.";
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === "string" && msg.length > 0) return msg;
  }
  return "Не удалось сохранить пациента.";
}

export default function PatientsPage() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    if (user) return;
    void authApi.getCurrentUser().then((u) => {
      if (u) setUser(u);
    });
  }, [user, setUser]);

  const { data = [] } = useQuery({ queryKey: ["patients"], queryFn: patientsService.list });
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [policyNumber, setPolicyNumber] = useState("");

  const createMutation = useMutation({
    mutationFn: () =>
      patientsService.create({
        fullName: fullName.trim(),
        phone: phone.trim(),
        birthDate: new Date().toISOString(),
        gender: "male",
        policyNumber: policyNumber.trim() || `POL-${Date.now()}`,
        createdAt: new Date().toISOString(),
      }),
    onSuccess: () => {
      setFullName("");
      setPhone("");
      setPolicyNumber("");
      qc.invalidateQueries({ queryKey: ["patients"] });
      toast.success("Пациент добавлен.");
    },
    onError: (err: unknown) => {
      const msg = appwriteErrorMessage(err);
      toast.error(msg);
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      toast.error("Заполните ФИО и телефон.");
      return;
    }
    createMutation.mutate();
  };

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Пациенты</h1>
      {!user && (
        <p className="mb-4 rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Добавление записей в Appwrite требует входа (правило{" "}
          <code className="rounded bg-amber-100 px-1">create: users</code>).{" "}
          <Link href="/login" className="font-medium text-blue-700 underline">
            Войти
          </Link>
        </p>
      )}
      <form className="mb-4 grid gap-2 md:grid-cols-4" onSubmit={onSubmit}>
        <input className="rounded border p-2" placeholder="ФИО" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <input className="rounded border p-2" placeholder="Телефон" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <input className="rounded border p-2" placeholder="Номер полиса (необязательно)" value={policyNumber} onChange={(e) => setPolicyNumber(e.target.value)} />
        <button
          type="submit"
          disabled={createMutation.isPending}
          className="rounded bg-blue-600 p-2 text-white disabled:opacity-60"
        >
          {createMutation.isPending ? "Сохранение…" : "Добавить"}
        </button>
      </form>
      <div className="space-y-2">
        {data.map((p) => (
          <div key={p.$id} className="rounded bg-white p-3 shadow-sm">
            <p className="font-medium">{p.fullName}</p>
            <p className="text-sm text-gray-600">{p.phone}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
