"use client";

import { useQuery } from "@tanstack/react-query";
import { scheduleService } from "@/services/scheduleService";

export default function SchedulePage() {
  const { data = [] } = useQuery({ queryKey: ["schedule"], queryFn: scheduleService.list });

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Расписание врачей</h1>
      <div className="space-y-2">
        {data.map((slot) => (
          <div key={slot.$id} className="rounded bg-white p-3 shadow-sm">
            <p className="font-medium">Врач: {slot.doctorId}</p>
            <p className="text-sm text-gray-600">
              {slot.date} {slot.startTime}-{slot.endTime}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
