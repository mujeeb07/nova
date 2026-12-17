import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Smartphone,
} from "lucide-react";
import type { VendorSetupFormData } from "../types/onboarding.types";

interface Step6PayoutDetailsProps {
  data: VendorSetupFormData;
  onChange: (fields: Partial<VendorSetupFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export const Step6PayoutDetails: React.FC<Step6PayoutDetailsProps> = ({
  data,
  onChange,
  onNext,
  onBack,
}) => {
  const [showAccount, setShowAccount] = useState(false);

  const accountMismatch =
    data.confirmAccountNumber.length > 0 &&
    data.accountNumber !== data.confirmAccountNumber;

  const handleVerifyBank = () => {
    if (!data.accountNumber || accountMismatch || !data.ifscCode) return;
    onChange({ isBankVerified: true });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
        Set up your payout details
      </h1>
      <p className="text-slate-500 text-sm mt-1 mb-6">
        Add your bank account so Nova can send payments for completed orders.
      </p>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
          <Lock className="w-4 h-4 text-[#0B5D51] shrink-0 mt-0.5" />
          <p>
            <strong className="text-slate-800">
              Your payout information is securely stored.
            </strong>{" "}
            We use industry-standard encryption to protect your financial data.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Account Holder Name *
          </label>
          <input
            type="text"
            value={data.accountHolderName}
            onChange={(e) => onChange({ accountHolderName: e.target.value })}
            placeholder="As it appears on your bank statement"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B5D51] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Bank Account Number *
            </label>
            <div className="relative">
              <input
                type={showAccount ? "text" : "password"}
                value={data.accountNumber}
                onChange={(e) =>
                  onChange({ accountNumber: e.target.value, isBankVerified: false })
                }
                placeholder="Enter account number"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-sm focus:border-[#0B5D51] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowAccount(!showAccount)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showAccount ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Confirm Account Number *
            </label>
            <input
              type="text"
              value={data.confirmAccountNumber}
              onChange={(e) =>
                onChange({
                  confirmAccountNumber: e.target.value,
                  isBankVerified: false,
                })
              }
              placeholder="Re-enter account number"
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none ${
                accountMismatch
                  ? "border-red-400 focus:border-red-500"
                  : "border-slate-300 focus:border-[#0B5D51]"
              }`}
            />
            {accountMismatch && (
              <p className="text-[11px] text-red-500 mt-1">
                Account numbers do not match
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              IFSC Code *
            </label>
            <input
              type="text"
              value={data.ifscCode}
              onChange={(e) =>
                onChange({ ifscCode: e.target.value.toUpperCase() })
              }
              placeholder="E.G. HDFC0001234"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:border-[#0B5D51] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Bank Name *
            </label>
            <input
              type="text"
              value={data.bankName}
              onChange={(e) => onChange({ bankName: e.target.value })}
              placeholder="e.g. State Bank of India"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B5D51] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Branch Name *
          </label>
          <input
            type="text"
            value={data.branchName}
            onChange={(e) => onChange({ branchName: e.target.value })}
            placeholder="e.g. MG Road Branch, Kochi"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B5D51] focus:outline-none"
          />
        </div>

        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-slate-200" />
          <span className="flex-shrink mx-3 text-[10px] font-semibold tracking-widest text-slate-400">
            OPTIONAL
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            UPI ID (Optional)
          </label>
          <div className="relative">
            <Smartphone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={data.upiId}
              onChange={(e) => onChange({ upiId: e.target.value })}
              placeholder="yourname@okaxis"
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3.5 py-2.5 text-sm focus:border-[#0B5D51] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleVerifyBank}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border transition ${
              data.isBankVerified
                ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                : "border-[#0B5D51] text-[#0B5D51] hover:bg-emerald-50"
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {data.isBankVerified ? "Bank Details Verified" : "Verify Bank Details"}
          </button>
          <span className="text-xs text-slate-400">
            Confirm your IFSC and account number before continuing.
          </span>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <button
          type="button"
          disabled={accountMismatch}
          onClick={onNext}
          className="inline-flex items-center gap-2 bg-[#0B5D51] hover:bg-[#094a40] disabled:opacity-50 text-white text-sm font-medium px-6 py-2.5 rounded-lg transition"
        >
          Save & Continue <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};