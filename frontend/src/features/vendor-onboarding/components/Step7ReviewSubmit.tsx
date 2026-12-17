import React from "react";
import {
  CheckCircle2,
  Clock,
  Landmark,
  MapPin,
  Pencil,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import type { VendorSetupFormData } from "../types/onboarding.types";

interface Step7ReviewSubmitProps {
  data: VendorSetupFormData;
  onChange: (fields: Partial<VendorSetupFormData>) => void;
  onJumpToStep: (step: number) => void;
  onSubmit: () => void;
  onBack: () => void;
  isSubmitting: boolean;
}

export const Step7ReviewSubmit: React.FC<Step7ReviewSubmitProps> = ({
  data,
  onChange,
  onJumpToStep,
  onSubmit,
  onBack,
  isSubmitting,
}) => {
  const maskedAccount =
    data.accountNumber.length >= 4
      ? `•••• ${data.accountNumber.slice(-4)}`
      : "Not provided";

  return (
    <div>
      <div className="text-center max-w-xl mx-auto mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Review your store information
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Make sure everything is correct before submitting your store for verification. You can edit any section below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Store className="w-4 h-4 text-[#0B5D51]" /> Business
            </div>
            <button
              type="button"
              onClick={() => onJumpToStep(1)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D51] hover:underline"
            >
              <Pencil className="w-3 h-3" /> Edit
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-slate-400">Store Name</p>
              <p className="font-semibold text-slate-800 mt-0.5">
                {data.shopName || "—"}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Business Type</p>
              <p className="font-semibold text-slate-800 mt-0.5">
                {data.businessType || "—"}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-slate-400">Contact</p>
              <p className="font-semibold text-slate-800 mt-0.5">
                {data.email} • {data.phone}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <MapPin className="w-4 h-4 text-[#0B5D51]" /> Location
            </div>
            <button
              type="button"
              onClick={() => onJumpToStep(2)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D51] hover:underline"
            >
              <Pencil className="w-3 h-3" /> Edit
            </button>
          </div>
          <div className="text-xs">
            <p className="text-slate-400">Physical Address</p>
            <p className="font-semibold text-slate-800 mt-1 leading-relaxed">
              {data.addressLine1}
              {data.addressLine2 ? `, ${data.addressLine2}` : ""}
              <br />
              {data.city}, {data.district}, {data.state} {data.zipCode}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Sparkles className="w-4 h-4 text-[#0B5D51]" /> Services
            </div>
            <button
              type="button"
              onClick={() => onJumpToStep(3)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D51] hover:underline"
            >
              <Pencil className="w-3 h-3" /> Edit
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.services.map((srv) => (
              <span
                key={srv.id}
                className="bg-emerald-50 text-[#0B5D51] text-xs font-semibold px-3 py-1 rounded-full"
              >
                {srv.name} (₹{srv.price})
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Users className="w-4 h-4 text-[#0B5D51]" /> Capacity
            </div>
            <button
              type="button"
              onClick={() => onJumpToStep(4)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D51] hover:underline"
            >
              <Pencil className="w-3 h-3" /> Edit
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-slate-400">Daily Laundry</p>
              <p className="font-bold text-sm text-slate-800 mt-0.5">
                {data.dailyLaundryCapacityKg} KG/day
              </p>
            </div>
            <div>
              <p className="text-slate-400">Daily Items</p>
              <p className="font-bold text-sm text-slate-800 mt-0.5">
                {data.dailyItemCapacity} Items/day
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Clock className="w-4 h-4 text-[#0B5D51]" /> Operating Hours
            </div>
            <button
              type="button"
              onClick={() => onJumpToStep(5)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D51] hover:underline"
            >
              <Pencil className="w-3 h-3" /> Edit
            </button>
          </div>
          <div className="space-y-1.5 text-xs">
            {data.schedule.map((d) => (
              <div key={d.day} className="flex justify-between">
                <span className="text-slate-500">{d.label}</span>
                <span className="font-semibold text-slate-800">
                  {d.isOpen ? `${d.openTime} – ${d.closeTime}` : "Closed"}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Landmark className="w-4 h-4 text-[#0B5D51]" /> Payout
            </div>
            <button
              type="button"
              onClick={() => onJumpToStep(6)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D51] hover:underline"
            >
              <Pencil className="w-3 h-3" /> Edit
            </button>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
              <Landmark className="w-4 h-4" />
            </div>
            <div>
              <p className="text-slate-400">Connected Account</p>
              <p className="font-semibold text-slate-800 mt-0.5">
                {data.bankName || "Bank Account"} {maskedAccount}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <label className="flex items-start gap-3 cursor-pointer text-xs text-slate-600">
          <input
            type="checkbox"
            checked={data.agreedToTerms}
            onChange={(e) => onChange({ agreedToTerms: e.target.checked })}
            className="mt-0.5 rounded border-slate-300 text-[#0B5D51] focus:ring-[#0B5D51]"
          />
          <span>
            I confirm that the information provided is accurate and I agree to the{" "}
            <a href="#terms" className="text-[#0B5D51] underline font-medium">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#agreement" className="text-[#0B5D51] underline font-medium">
              Vendor Agreement
            </a>
            .
          </span>
        </label>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium px-5 py-2.5 rounded-lg"
          >
            Back
          </button>

          <div className="text-right">
            <button
              type="button"
              disabled={!data.agreedToTerms || isSubmitting}
              onClick={onSubmit}
              className="inline-flex items-center gap-2 bg-[#0B5D51] hover:bg-[#094a40] disabled:opacity-50 text-white text-sm font-medium px-6 py-2.5 rounded-lg transition"
            >
              {isSubmitting ? "Submitting..." : "Submit for Verification"}
              <CheckCircle2 className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-slate-400 mt-1.5">
              After submission, Nova&apos;s admin team will review your store information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};