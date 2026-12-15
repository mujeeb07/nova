import React from "react";
import { AlertTriangle, Check, CheckCircle2, Clock, RefreshCw, ShieldCheck, Truck } from "lucide-react";
import type { PartnerVerificationSections } from "../../../store/authStore";

interface StatusViewProps {
    applicationId: string;
    partnerName: string;
    submittedDate: string;
    rejectionTitle?: string | null;
    rejectionReason?: string | null;
    sections?: PartnerVerificationSections;
    onRefreshStatus: () => void;
    onUpdateInfo: () => void;
    onGoDashboard: () => void;
}

export const PartnerUnderReviewView: React.FC<StatusViewProps> = ({
    applicationId,
    partnerName,
    submittedDate,
    onRefreshStatus,
}) => (
    <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-2xl p-8 shadow-sm my-8">
        <div className="w-14 h-14 rounded-full bg-blue-50 text-[#2563eb] flex items-center justify-center mx-auto mb-4">
            <Truck className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-center text-slate-900">Your account is under verification</h1>
        <p className="text-xs text-slate-500 text-center mt-2 leading-relaxed">
            Thanks for applying to deliver with Nova, {partnerName}. Our team is reviewing your ID and vehicle documents.
        </p>

        <div className="mt-6 space-y-4 relative pl-8 before:content-[''] before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            <div className="relative">
                <span className="absolute -left-8 w-7 h-7 rounded-full bg-[#2563eb] text-white flex items-center justify-center">
                    <Check className="w-4 h-4" />
                </span>
                <p className="text-xs font-bold text-slate-800">Registration Submitted</p>
                <p className="text-[11px] text-slate-400">Application ID: {applicationId}</p>
            </div>
            <div className="relative">
                <span className="absolute -left-8 w-7 h-7 rounded-full border-2 border-[#2563eb] bg-white flex items-center justify-center">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" />
                </span>
                <p className="text-xs font-bold text-[#2563eb]">Documents Under Review</p>
                <p className="text-[11px] text-slate-400">Submitted on {submittedDate}</p>
            </div>
            <div className="relative">
                <span className="absolute -left-8 w-7 h-7 rounded-full border-2 border-slate-200 bg-white flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-slate-300" />
                </span>
                <p className="text-xs font-semibold text-slate-400">Ready to Deliver</p>
            </div>
        </div>

        <button
            type="button"
            onClick={onRefreshStatus}
            className="mt-7 w-full inline-flex items-center justify-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold py-3 rounded-lg transition"
        >
            <RefreshCw className="w-3.5 h-3.5" /> Check Verification Status
        </button>
    </div>
);

export const PartnerNeedsUpdateView: React.FC<StatusViewProps> = ({
    rejectionTitle,
    rejectionReason,
    sections,
    onUpdateInfo,
}) => {
    const sectionList = [
        { key: "personalInfo", label: "Personal Information", state: sections?.personalInfo ?? "pending" },
        { key: "contactInfo", label: "Contact & Address ID", state: sections?.contactInfo ?? "pending" },
        { key: "vehicleInfo", label: "Vehicle Details", state: sections?.vehicleInfo ?? "pending" },
        { key: "vehicleDocument", label: "DL & RC Documents", state: sections?.vehicleDocument ?? "pending" },
    ];

    return (
        <div className="max-w-lg mx-auto bg-white border border-red-200 rounded-2xl p-8 shadow-sm my-8">
            <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold text-center text-slate-900">
                {rejectionTitle || "Verification needs attention"}
            </h1>
            <p className="text-xs text-red-700 bg-red-50 border border-red-100 rounded-lg p-3 mt-3 text-center">
                {rejectionReason || "Please review the highlighted sections below and re-submit clear documents."}
            </p>

            <div className="mt-5 divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {sectionList.map((sec) => (
                    <div key={sec.key} className="px-4 py-3 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">{sec.label}</span>
                        {sec.state === "verified" ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                            </span>
                        ) : sec.state === "needs_update" ? (
                            <span className="inline-flex items-center gap-1 text-red-600 font-semibold">
                                <AlertTriangle className="w-3.5 h-3.5" /> Needs Update
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1 text-slate-500">
                                <Clock className="w-3.5 h-3.5" /> Pending
                            </span>
                        )}
                    </div>
                ))}
            </div>

            <button
                type="button"
                onClick={onUpdateInfo}
                className="mt-6 w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold py-3 rounded-lg transition"
            >
                Update Information
            </button>
        </div>
    );
};

export const PartnerVerifiedView: React.FC<StatusViewProps> = ({ partnerName, onGoDashboard }) => (
    <div className="max-w-lg mx-auto bg-white border border-emerald-200 rounded-2xl p-8 shadow-sm my-8 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-9 h-9" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
            You&apos;re verified and ready to deliver!
        </h1>
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            Welcome aboard, {partnerName}! Your documents have been approved. Go online in your dashboard to start accepting pickup and delivery tasks.
        </p>

        <button
            type="button"
            onClick={onGoDashboard}
            className="mt-7 w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold py-3 rounded-lg transition"
        >
            Go to Delivery Dashboard →
        </button>
    </div>
);