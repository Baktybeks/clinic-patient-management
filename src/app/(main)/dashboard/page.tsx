"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboardService";

export default function DashboardPage() {
  const { data } = useQuery({
    queryKey: ["dashboard"],
    queryFn: dashboardService.getStats,
  });

  const stats = data || {
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointments: 0,
    todayAppointments: 0,
    completedAppointments: 0,
  };

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Дашборд поликлиники</h1>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Card title="Пациенты" value={stats.totalPatients} />
        <Card title="Врачи" value={stats.totalDoctors} />
        <Card title="Всего приемов" value={stats.totalAppointments} />
        <Card title="Приемов сегодня" value={stats.todayAppointments} />
        <Card title="Завершенные приемы" value={stats.completedAppointments} />
      </div>
    </section>
  );
}

function Card({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  );
}
