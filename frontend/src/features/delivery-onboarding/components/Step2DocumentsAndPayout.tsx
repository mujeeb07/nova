import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, FileCheck2, Loader2, Upload } from "lucide-react";
import type { DeliveryOnboardingFormData } from "../types/deliveryOnboarding.types";
import { uploadPartnerDocumentToS3 } from "../api/deliveryOnboardingApi";

interface Props {
    data: DeliveryOnboardingFormData;
    onChange: (patch: Partial<DeliveryOnboardingFormData>) => void;
    onSubmit: () => void;
    onBack: () => void;
    isSubmitting: boolean;
}

export const Step2DocumentsAndPayout: React.FC<Props> = ({
    data,
    onChange,
    onSubmit,
    onBack,
    isSubmitting,
}) => {
    const [uploadingKey, setUploadingKey] = useState<"nationalIdUrl" | "drivingLicenseUrl" | "rcDocUrl" | null>(null);
    const [uploadError, setUploadError] = useState<string | null>(null);

    const isMotorized = data.vehicleType !== "bicycle";
    const accountMismatch =
        data.confirmAccountNumber.length > 0 && data.accountNumber !== data.confirmAccountNumber;

    const handleUpload = async (
        e: React.ChangeEvent<HTMLInputElement>,
        field: "nationalIdUrl" | "drivingLicenseUrl" | "rcDocUrl"
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadError(null);
        setUploadingKey(field);
        try {
            const url = await uploadPartnerDocumentToS3(file);
            onChange({ [field]: url });
        } catch (err: any) {
            setUploadError(err?.message ?? "Document upload failed");
        } finally {
            setUploadingKey(null);
            e.target.value = "";
        }
    };

    const isFormValid =
        Boolean(data.nationalIdUrl) &&
        (!isMotorized || (Boolean(data.drivingLicenseUrl) && Boolean(data.rcDocUrl))) &&
        Boolean(data.accountHolderName.trim()) &&
        Boolean(data.accountNumber.trim()) &&
        !accountMismatch &&
        Boolean(data.ifscCode.trim()) &&
        Boolean(data.bankName.trim());

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Identity, Vehicle Docs & Payout</h1>
                <p className="text-sm text-slate-500 mt-1">
                    Upload clear photos of your ID and vehicle documents for admin verification.
                </p>
            </div>

            {uploadError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                    {uploadError}
                </div>
            )}

            {/* 1. National ID Section */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-sm font-bold text-slate-800">1. Government Identity Proof *</h2>
                <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">ID Document Type</label>
                    <select
                        value={data.nationalIdType}
                        onChange={(e) => onChange({ nationalIdType: e.target.value as any })}
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-[#2563eb] focus:outline-none"
                    >
                        <option value="Aadhaar Card">Aadhaar Card</option>
                        <option value="Passport">Passport</option>
                        <option value="Voter ID">Voter ID</option>
                    </select>
                    <p className="text-[11px] text-slate-500 mt-1">
                        Hint: Upload an address-bearing ID such as your <strong>Aadhaar Card, Passport, or Voter ID</strong>.
                    </p>
                </div>

                <label className="flex items-center justify-between border-2 border-dashed border-slate-300 hover:border-[#2563eb] rounded-xl p-4 cursor-pointer transition">
                    <div className="flex items-center gap-3">
                        {uploadingKey === "nationalIdUrl" ? (
                            <Loader2 className="w-5 h-5 animate-spin text-[#2563eb]" />
                        ) : data.nationalIdUrl ? (
                            <FileCheck2 className="w-5 h-5 text-emerald-600" />
                        ) : (
                            <Upload className="w-5 h-5 text-slate-400" />
                        )}
                        <div>
                            <p className="text-xs font-semibold text-slate-800">
                                {data.nationalIdUrl ? `${data.nationalIdType} Uploaded` : `Upload ${data.nationalIdType}`}
                            </p>
                            <p className="text-[11px] text-slate-400">JPG, PNG, or WEBP (Max 5MB)</p>
                        </div>
                    </div>
                    <span className="text-xs font-semibold text-[#2563eb]">
                        {data.nationalIdUrl ? "Replace" : "Choose File"}
                    </span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, "nationalIdUrl")} />
                </label>
            </div>

            {/* 2. Driving License & RC (Motorized Only) */}
            {isMotorized && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-sm font-bold text-slate-800">2. Driving License & Vehicle RC *</h2>

                    <label className="flex items-center justify-between border-2 border-dashed border-slate-300 hover:border-[#2563eb] rounded-xl p-4 cursor-pointer transition">
                        <div className="flex items-center gap-3">
                            {uploadingKey === "drivingLicenseUrl" ? (
                                <Loader2 className="w-5 h-5 animate-spin text-[#2563eb]" />
                            ) : data.drivingLicenseUrl ? (
                                <FileCheck2 className="w-5 h-5 text-emerald-600" />
                            ) : (
                                <Upload className="w-5 h-5 text-slate-400" />
                            )}
                            <div>
                                <p className="text-xs font-semibold text-slate-800">
                                    {data.drivingLicenseUrl ? "Driving License Uploaded" : "Upload Driving License (DL) *"}
                                </p>
                                <p className="text-[11px] text-slate-400">Valid two-wheeler/four-wheeler license</p>
                            </div>
                        </div>
                        <span className="text-xs font-semibold text-[#2563eb]">
                            {data.drivingLicenseUrl ? "Replace" : "Choose File"}
                        </span>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, "drivingLicenseUrl")} />
                    </label>

                    <label className="flex items-center justify-between border-2 border-dashed border-slate-300 hover:border-[#2563eb] rounded-xl p-4 cursor-pointer transition">
                        <div className="flex items-center gap-3">
                            {uploadingKey === "rcDocUrl" ? (
                                <Loader2 className="w-5 h-5 animate-spin text-[#2563eb]" />
                            ) : data.rcDocUrl ? (
                                <FileCheck2 className="w-5 h-5 text-emerald-600" />
                            ) : (
                                <Upload className="w-5 h-5 text-slate-400" />
                            )}
                            <div>
                                <p className="text-xs font-semibold text-slate-800">
                                    {data.rcDocUrl ? "Registration Certificate Uploaded" : "Upload Vehicle RC Book / Card *"}
                                </p>
                                <p className="text-[11px] text-slate-400">Must match {data.registrationNumber || "your plate number"}</p>
                            </div>
                        </div>
                        <span className="text-xs font-semibold text-[#2563eb]">
                            {data.rcDocUrl ? "Replace" : "Choose File"}
                        </span>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, "rcDocUrl")} />
                    </label>
                </div>
            )}

            {/* 3. Bank Payout Details */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-sm font-bold text-slate-800">
                    {isMotorized ? "3." : "2."} Bank Payout Details *
                </h2>

                <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Account Holder Name *</label>
                    <input
                        type="text"
                        value={data.accountHolderName}
                        onChange={(e) => onChange({ accountHolderName: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none"
                    />
                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Account Number *
                        </label>
                        <input
                            type="password"
                            value={data.accountNumber}
                            onChange={(e) => onChange({ accountNumber: e.target.value })}
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Confirm Account Number *
                        </label>
                        <input
                            type="text"
                            value={data.confirmAccountNumber}
                            onChange={(e) => onChange({ confirmAccountNumber: e.target.value })}
                            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none ${
                                accountMismatch
                                    ? "border-red-400"
                                    : "border-slate-300 focus:border-[#2563eb]"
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
                            placeholder="FDRL0001660"
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:border-[#2563eb] focus:outline-none"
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
                            placeholder="Federal Bank"
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Branch Name
                        </label>
                        <input
                            type="text"
                            value={data.branchName}
                            onChange={(e) => onChange({ branchName: e.target.value })}
                            placeholder="Maradu Branch"
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            UPI ID (Optional)
                        </label>
                        <input
                            type="text"
                            value={data.upiId}
                            onChange={(e) => onChange({ upiId: e.target.value })}
                            placeholder="name@okicici"
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none"
                        />
                    </div>
                </div>
            </div>

            {/* Footer Navigation */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button
                    type="button"
                    disabled={!isFormValid || isSubmitting || uploadingKey !== null}
                    onClick={onSubmit}
                    className="inline-flex items-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition"
                >
                    {isSubmitting ? "Submitting..." : "Submit Application"}
                    <CheckCircle2 className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};