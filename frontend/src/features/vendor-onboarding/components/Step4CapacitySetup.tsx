import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { VendorSetupFormData } from "../types/onboarding.types";

interface Step4CapacitySetupProps {
  data: VendorSetupFormData;
  onChange: (fields: Partial<VendorSetupFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export const Step4CapacitySetup: React.FC<Step4CapacitySetupProps> = ({
  data,
  onChange,
  onNext,
  onBack,
}) => {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
        How much can your store handle?
      </h1>
      <p className="text-slate-500 text-sm mt-1 mb-6">
        Set your daily processing capacity so Nova can assign orders your store can comfortably handle.
      </p>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Daily Laundry Capacity
          </label>
          <div className="relative">
            <input
              type="number"
              min="0"
              value={data.dailyLaundryCapacityKg}
              onChange={(e) =>
                onChange({ dailyLaundryCapacityKg: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-300 px-4 py-3 pr-20 text-sm font-medium focus:border-[#0B5D51] focus:outline-none"
            />
            <span className="absolute right-4 top-3.5 text-xs font-medium text-slate-400">
              KG/day
            </span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Daily Item Capacity
          </label>
          <div className="relative">
            <input
              type="number"
              min="0"
              value={data.dailyItemCapacity}
              onChange={(e) =>
                onChange({ dailyItemCapacity: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-300 px-4 py-3 pr-24 text-sm font-medium focus:border-[#0B5D51] focus:outline-none"
            />
            <span className="absolute right-4 top-3.5 text-xs font-medium text-slate-400">
              Items/day
            </span>
          </div>
        </div>

        <hr className="border-slate-100" />

        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Pause new orders when capacity is reached
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Nova uses your capacity to avoid assigning more orders than your store can handle.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={data.pauseWhenCapacityReached}
            onClick={() =>
              onChange({ pauseWhenCapacityReached: !data.pauseWhenCapacityReached })
            }
            className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
              data.pauseWhenCapacityReached ? "bg-[#0B5D51]" : "bg-slate-300"
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                data.pauseWhenCapacityReached ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium px-4 py-2.5 rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" /> Back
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