"use client";

import type { AdminDatePeriod } from "@/lib/admin-date";

export default function AdminDateFilter({
  period,
  selectedDate,
  onPeriodChange,
  onDateChange,
}: {
  period: AdminDatePeriod;
  selectedDate: string;
  onPeriodChange: (period: AdminDatePeriod) => void;
  onDateChange: (date: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-end gap-gutter-sm">
      <label className="flex flex-col gap-1 text-label-sm text-light-on-surface-variant">
        Tanggal pengajuan
        <select
          value={period}
          onChange={(event) => onPeriodChange(event.target.value as AdminDatePeriod)}
          className="rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-sm text-light-on-surface outline-none focus:border-forest-green"
        >
          <option value="all">Semua tanggal</option>
          <option value="today">Hari ini</option>
          <option value="yesterday">Kemarin</option>
          <option value="custom">Pilih tanggal</option>
        </select>
      </label>
      {period === "custom" && (
        <label className="flex flex-col gap-1 text-label-sm text-light-on-surface-variant">
          Pilih tanggal
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => onDateChange(event.target.value)}
            className="rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-sm text-light-on-surface outline-none focus:border-forest-green"
          />
        </label>
      )}
    </div>
  );
}
