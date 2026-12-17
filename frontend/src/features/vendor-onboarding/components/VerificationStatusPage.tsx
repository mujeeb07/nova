import React from "react";
import {
  ArrowLeft,
  Check,
  Headphones,
  Info,
  RefreshCw,
  Store,
} from "lucide-react";

interface VerificationStatusPageProps {
  businessName: string;
  email: string;
  applicationId: string;
  submittedDate: string;
  onRefreshStatus: () => void;
  onBack?: () => void;
}

export const VerificationStatusPage: React.FC<VerificationStatusPageProps> = ({
  businessName,
  email,
  applicationId,
  submittedDate,
  onRefreshStatus,
  onBack,
}) => {
  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col justify-between p-6">
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        ) : (
          <div />
        )}
        <span className="text-xl font-bold text-[#0B5D51]">nova Vendor</span>
        <div className="w-12" />
      </div>

      <div className="max-w-lg w-full mx-auto bg-white border border-slate-200 rounded-2xl p-8 shadow-sm my-8">
        <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#0B5D51] flex items-center justify-center mx-auto mb-4">
          <Store className="w-7 h-7" />
        </div>

        <h1 className="text-2xl font-bold text-center text-slate-900">
          Your account is under verification
        </h1>
        <p className="text-xs text-slate-500 text-center mt-2 leading-relaxed">
          Thanks for registering with Nova. Your vendor account has been submitted successfully and is currently being reviewed by our admin team. Once verified, you&apos;ll be able to access your vendor dashboard.
        </p>

        <div className="mt-7 space-y-5 relative pl-8 before:content-[''] before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
          <div className="relative">
            <span className="absolute -left-8 w-7 h-7 rounded-full bg-[#0B5D51] text-white flex items-center justify-center">
              <Check className="w-4 h-4" />
            </span>
            <p className="text-xs font-bold text-slate-800">
              Registration Submitted
            </p>
            <p className="text-[11px] text-slate-400">
              Your application has been received.
            </p>
          </div>

          <div className="relative">
            <span className="absolute -left-8 w-7 h-7 rounded-full border-2 border-[#0B5D51] bg-white flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0B5D51]" />
            </span>
            <p className="text-xs font-bold text-[#0B5D51]">
              Documents Under Review
            </p>
            <p className="text-[11px] text-slate-400">
              Our team is verifying your details.
            </p>
          </div>

          <div className="relative">
            <span className="absolute -left-8 w-7 h-7 rounded-full border-2 border-slate-200 bg-white flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-slate-300" />
            </span>
            <p className="text-xs font-semibold text-slate-400">
              Account Verification
            </p>
            <p className="text-[11px] text-slate-400">
              Final approval and dashboard access.
            </p>
          </div>
        </div>

        <div className="mt-7 bg-slate-50 border border-slate-200/80 rounded-xl p-4">
          <p className="text-xs font-bold text-slate-700 mb-3">
            Application Details
          </p>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-slate-400 text-[11px]">Business Name</p>
              <p className="font-semibold text-slate-800">{businessName}</p>
            </div>
            <div>
              <p className="text-slate-400 text-[11px]">Email</p>
              <p className="font-semibold text-slate-800 truncate">{email}</p>
            </div>
            <div>
              <p className="text-slate-400 text-[11px]">Application ID</p>
              <p className="font-semibold text-slate-800">{applicationId}</p>
            </div>
            <div>
              <p className="text-slate-400 text-[11px]">Submitted</p>
              <p className="font-semibold text-slate-800">{submittedDate}</p>
            </div>
            <div className="col-span-2">
              <p className="text-slate-400 text-[11px] mb-1">Status</p>
              <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Under
                Verification
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 bg-emerald-50/70 border border-emerald-200/70 rounded-lg p-3 flex items-center gap-2 text-[11px] text-[#0B5D51]">
          <Info className="w-4 h-4 shrink-0" />
          <span>
            Your dashboard will become available automatically after your account is approved by the nova admin team.
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onRefreshStatus}
            className="inline-flex items-center justify-center gap-1.5 bg-[#0B5D51] hover:bg-[#094a40] text-white text-xs font-semibold py-2.5 px-4 rounded-lg transition"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Check Verification Status
          </button>
          <a
            href="mailto:support@nova.com"
            className="inline-flex items-center justify-center gap-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2.5 px-4 rounded-lg transition"
          >
            <Headphones className="w-3.5 h-3.5" /> Contact Support
          </a>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        Need help?{" "}
        <a
          href="mailto:support@nova.com"
          className="underline hover:text-slate-600"
        >
          Contact Nova Support
        </a>
      </p>
    </div>
  );
};