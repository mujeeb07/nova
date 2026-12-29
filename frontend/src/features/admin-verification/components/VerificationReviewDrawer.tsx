import React, { useState } from "react";
import { CheckCircle2, ExternalLink, FileText, X, XCircle } from "lucide-react";
import type { PartnerSections, SectionState } from "../api/verificationApi";

interface ReviewDrawerProps {
    vendor: any | null;
    partner: any | null;
    isSubmitting: boolean;
    onClose: () => void;
    onApproveVendor: (vendorId: string) => void;
    onRejectVendor: (vendorId: string, rejectionReason: string) => void;
    onApprovePartner: (partnerId: string) => void;
    onRejectPartner: (
        partnerId: string,
        payload: {
            rejectionTitle: string;
            rejectionReason: string;
            sections: PartnerSections;
        }
    ) => void;
}

export const VerificationReviewDrawer: React.FC<ReviewDrawerProps> = ({
    vendor,
    partner,
    isSubmitting,
    onClose,
    onApproveVendor,
    onRejectVendor,
    onApprovePartner,
    onRejectPartner,
}) => {
    const [rejectMode, setRejectMode] = useState(false);
    const [rejectionTitle, setRejectionTitle] = useState("Verification needs attention");
    const [rejectionReason, setRejectionReason] = useState("");
    const [sections, setSections] = useState<PartnerSections>({
        personalInfo: partner?.verification?.sections?.personalInfo ?? "verified",
        contactInfo: partner?.verification?.sections?.contactInfo ?? "verified",
        vehicleInfo: partner?.verification?.sections?.vehicleInfo ?? "verified",
        vehicleDocument: partner?.verification?.sections?.vehicleDocument ?? "verified",
    });

    if (!vendor && !partner) return null;

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex justify-end">
            <div className="w-full max-w-xl bg-white h-full overflow-y-auto p-6 flex flex-col justify-between shadow-2xl">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                {vendor ? vendor.shopName : `${partner.firstName} ${partner.lastName}`}
                            </h2>
                            <p className="text-xs text-slate-500">
                                {vendor
                                    ? `Vendor Application • ${vendor.email}`
                                    : `${partner.applicationId} • ${partner.email}`}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* VENDOR DATA */}
                    {vendor && (
                        <div className="space-y-5 text-xs">
                            {vendor.shopImages?.[0] && (
                                <img
                                    src={vendor.shopImages[0]}
                                    alt="Store Cover"
                                    className="w-full h-40 object-cover rounded-xl border border-slate-200"
                                />
                            )}

                            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                                <div>
                                    <p className="text-slate-400">Owner Name</p>
                                    <p className="font-semibold text-slate-800">{vendor.ownerName}</p>
                                </div>
                                <div>
                                    <p className="text-slate-400">Phone</p>
                                    <p className="font-semibold text-slate-800">{vendor.phone}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-slate-400">Address</p>
                                    <p className="font-semibold text-slate-800 mt-0.5">
                                        {vendor.addresses?.[0]?.street}, {vendor.addresses?.[0]?.city},{" "}
                                        {vendor.addresses?.[0]?.district}, {vendor.addresses?.[0]?.state} -{" "}
                                        {vendor.addresses?.[0]?.zipCode}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-slate-400">Daily Capacity</p>
                                    <p className="font-semibold text-slate-800">
                                        {vendor.dailyOrderCapacity} KG / {vendor.dailyItemCapacity} Items
                                    </p>
                                </div>
                            </div>

                            <div>
                                <p className="font-bold text-slate-800 mb-2">Submitted Services</p>
                                <div className="flex flex-wrap gap-2">
                                    {(vendor.services ?? []).map((s: any) => (
                                        <span
                                            key={s.id}
                                            className="bg-emerald-50 text-[#0B5D51] font-semibold px-3 py-1 rounded-full"
                                        >
                                            {s.name} • ₹{s.price}/{s.pricingModel === "PER_KG" ? "KG" : "ITEM"}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {vendor.bankDetails && (
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-1">
                                    <p className="font-bold text-slate-800">Bank Payout Account</p>
                                    <p className="text-slate-600">
                                        {vendor.bankDetails.accountHolderName} • {vendor.bankDetails.bankName} (
                                        {vendor.bankDetails.ifscCode})
                                    </p>
                                    <p className="font-mono text-slate-700">
                                        A/C: {vendor.bankDetails.accountNumber}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* DELIVERY PARTNER DATA */}
                    {partner && (
                        <div className="space-y-5 text-xs">
                            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                                <div>
                                    <p className="text-slate-400">Date of Birth</p>
                                    <p className="font-semibold text-slate-800">
                                        {partner.dob ? new Date(partner.dob).toLocaleDateString("en-GB") : "—"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-slate-400">Phone</p>
                                    <p className="font-semibold text-slate-800">{partner.phone}</p>
                                </div>
                                <div>
                                    <p className="text-slate-400">Vehicle Type</p>
                                    <p className="font-semibold text-slate-800 capitalize">
                                        {partner.vehicle?.type ?? "—"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-slate-400">Registration Plate</p>
                                    <p className="font-mono font-semibold text-slate-800">
                                        {partner.vehicle?.registrationNumber || "N/A (Bicycle)"}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2.5">
                                <p className="font-bold text-slate-800">Uploaded Verification Documents</p>
                                {[
                                    {
                                        label: partner.documents?.nationalIdType || "Government ID",
                                        url: partner.documents?.nationalIdUrl,
                                    },
                                    {
                                        label: "Driving License (DL)",
                                        url: partner.documents?.drivingLicenseUrl,
                                    },
                                    {
                                        label: "Vehicle Registration (RC)",
                                        url: partner.vehicle?.rcDocUrl,
                                    },
                                ]
                                    .filter((doc) => Boolean(doc.url))
                                    .map((doc) => (
                                        <a
                                            key={doc.label}
                                            href={doc.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-[#524be3] transition"
                                        >
                                            <span className="inline-flex items-center gap-2 font-semibold text-slate-800">
                                                <FileText className="w-4 h-4 text-[#524be3]" />
                                                {doc.label}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-[#524be3] font-semibold">
                                                Inspect
                                                <ExternalLink className="w-3.5 h-3.5" />
                                            </span>
                                        </a>
                                    ))}
                            </div>

                            {/* Section-by-Section Review (Shown when rejecting) */}
                            {rejectMode && (
                                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
                                    <p className="font-bold text-slate-800">
                                        Section Status Feedback
                                    </p>
                                    {(
                                        [
                                            ["personalInfo", "Personal Info"],
                                            ["contactInfo", "Contact & Address ID"],
                                            ["vehicleInfo", "Vehicle Info"],
                                            ["vehicleDocument", "DL & RC Documents"],
                                        ] as [keyof PartnerSections, string][]
                                    ).map(([key, label]) => (
                                        <div
                                            key={key}
                                            className="flex items-center justify-between"
                                        >
                                            <span className="text-slate-700 font-medium">
                                                {label}
                                            </span>
                                            <select
                                                value={sections[key]}
                                                onChange={(e) =>
                                                    setSections((prev) => ({
                                                        ...prev,
                                                        [key]: e.target.value as SectionState,
                                                    }))
                                                }
                                                className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                                            >
                                                <option value="verified">Verified</option>
                                                <option value="needs_update">Needs Update</option>
                                            </select>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Rejection Reason Input */}
                    {rejectMode && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
                            {partner && (
                                <div>
                                    <label className="block text-xs font-bold text-red-900 mb-1">
                                        Rejection Title
                                    </label>
                                    <input
                                        type="text"
                                        value={rejectionTitle}
                                        onChange={(e) => setRejectionTitle(e.target.value)}
                                        className="w-full rounded-lg border border-red-200 bg-white px-3 py-2 text-xs"
                                    />
                                </div>
                            )}
                            <div>
                                <label className="block text-xs font-bold text-red-900 mb-1">
                                    Rejection Reason (Shown to applicant) *
                                </label>
                                <textarea
                                    rows={3}
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                    placeholder="Explain clearly what needs to be corrected..."
                                    className="w-full rounded-lg border border-red-200 bg-white p-2.5 text-xs focus:outline-none"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Buttons */}
                <div className="pt-4 mt-6 border-t border-slate-200 flex items-center justify-between gap-3">
                    {!rejectMode ? (
                        <>
                            <button
                                type="button"
                                onClick={() => setRejectMode(true)}
                                className="inline-flex items-center gap-1.5 border border-red-200 bg-white text-red-600 hover:bg-red-50 text-xs font-semibold px-4 py-2.5 rounded-lg transition cursor-pointer"
                            >
                                <XCircle className="w-4 h-4" /> Reject
                            </button>
                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() =>
                                    vendor ? onApproveVendor(vendor.id) : onApprovePartner(partner.id)
                                }
                                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition cursor-pointer"
                            >
                                <CheckCircle2 className="w-4 h-4" /> Approve &amp; Activate
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                onClick={() => setRejectMode(false)}
                                className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={!rejectionReason.trim() || isSubmitting}
                                onClick={() =>
                                    vendor
                                        ? onRejectVendor(vendor.id, rejectionReason.trim())
                                        : onRejectPartner(partner.id, {
                                              rejectionTitle: rejectionTitle.trim(),
                                              rejectionReason: rejectionReason.trim(),
                                              sections,
                                          })
                                }
                                className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition cursor-pointer"
                            >
                                Confirm Rejection
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};