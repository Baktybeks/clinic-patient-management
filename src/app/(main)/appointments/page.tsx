"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { appointmentsService } from "@/services/appointmentsService";

export default function AppointmentsPage() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["appointments"],
    queryFn: appointmentsService.list,
  });

  const changeStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "completed" | "cancelled" }) =>
      appointmentsService.updateStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  });

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Приемы</h1>
      <div className="space-y-2">
        {data.map((a) => (
          <div key={a.$id} className="rounded bg-white p-3 shadow-sm">
            <p className="font-medium">{a.reason}</p>
            <p className="text-sm text-gray-600">{a.appointmentDateTime}</p>
            <p className="mb-2 text-sm">Статус: {a.status}</p>
            <div className="flex gap-2">
              <button className="rounded bg-green-600 px-2 py-1 text-white" onClick={() => changeStatus.mutate({ id: a.$id, status: "completed" })}>Завершить</button>
              <button className="rounded bg-red-600 px-2 py-1 text-white" onClick={() => changeStatus.mutate({ id: a.$id, status: "cancelled" })}>Отменить</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
