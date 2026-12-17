import React, { useState } from "react";
import { ArrowRight, Copy, X } from "lucide-react";
import type { DaySchedule, VendorSetupFormData } from "../types/onboarding.types";

interface Step5OperatingHoursProps {
  data: VendorSetupFormData;
  onChange: (fields: Partial<VendorSetupFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export const Step5OperatingHours: React.FC<Step5OperatingHoursProps> = ({
  data,
  onChange,
  onNext,
  onBack,
}) => {
  const [closureDate, setClosureDate] = useState("");

  const updateDay = (index: number, patch: Partial<DaySchedule>) => {
    const updated = data.schedule.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange({ schedule: updated });
  };

  const applyMondayToWeekdays = () => {
    const monday = data.schedule[0];
    const weekdays = ["monday", "tuesday", "wednesday", "thursday", "friday"];
    const updated = data.schedule.map((item) =>
      weekdays.includes(item.day)
        ? {
            ...item,
            isOpen: monday.isOpen,
            openTime: monday.openTime,
            closeTime: monday.closeTime,
          }
        : item
    );
    onChange({ schedule: updated });
  };

  const handleAddClosure = () => {
    if (!closureDate || data.specialClosures.includes(closureDate)) return;
    onChange({ specialClosures: [...data.specialClosures, closureDate] });
    setClosureDate("");
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
        When is your store open?
      </h1>
      <p className="text-slate-500 text-sm mt-1 mb-6">
        Set your operating hours for customer orders and delivery partner pickups.
      </p>

      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-bold text-slate-800">Weekly Schedule</span>
        <button
          type="button"
          onClick={applyMondayToWeekdays}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5D51] hover:underline"
        >
          <Copy className="w-3.5 h-3.5" /> Apply Monday&apos;s hours to weekdays
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
        {data.schedule.map((dayObj, idx) => (
          <div
            key={dayObj.day}
            className={`px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 ${
              !dayObj.isOpen ? "bg-slate-50/80" : ""
            }`}
          >
            <div className="flex items-center gap-4 min-w-[160px]">
              <span className="text-sm font-medium text-slate-800 w-24">
                {dayObj.label}
              </span>
              <button
                type="button"
                onClick={() => updateDay(idx, { isOpen: !dayObj.isOpen })}
                className={`w-10 h-5 rounded-full transition-colors p-0.5 ${
                  dayObj.isOpen ? "bg-[#0B5D51]" : "bg-slate-300"
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${
                    dayObj.isOpen ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {dayObj.isOpen ? (
              <div className="flex items-center gap-2.5">
                <input
                  type="time"
                  value={dayObj.openTime}
                  onChange={(e) => updateDay(idx, { openTime: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#0B5D51] focus:outline-none"
                />
                <span className="text-xs text-slate-400">to</span>
                <input
                  type="time"
                  value={dayObj.closeTime}
                  onChange={(e) => updateDay(idx, { closeTime: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#0B5D51] focus:outline-none"
                />
              </div>
            ) : (
              <span className="text-xs font-medium text-slate-400 pr-2">Closed</span>
            )}
          </div>
        ))}
      </div>

      <div className="mt-5 bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Special Closure</h3>
            <p className="text-xs text-slate-500">
              Add holidays or specific dates when your store will be closed.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={closureDate}
              onChange={(e) => setClosureDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={handleAddClosure}
              className="border border-slate-300 hover:border-[#0B5D51] text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-lg"
            >
              + Add Date
            </button>
          </div>
        </div>

        {data.specialClosures.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100">
            {data.specialClosures.map((date) => (
              <span
                key={date}
                className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 text-xs px-2.5 py-1 rounded-md"
              >
                {date}
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      specialClosures: data.specialClosures.filter((d) => d !== date),
                    })
                  }
                >
                  <X className="w-3 h-3 text-slate-500 hover:text-red-500" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 bg-[#0B5D51] hover:bg-[#094a40] text-white text-sm font-medium px-6 py-2.5 rounded-lg transition"
        >
          Save & Continue <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};