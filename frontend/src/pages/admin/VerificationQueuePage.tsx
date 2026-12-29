import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, Search, Store, Truck } from "lucide-react";
import { adminVerificationApi } from "../../features/admin-verification/api/verificationApi";
import { VerificationReviewDrawer } from "../../features/admin-verification/components/VerificationReviewDrawer";

type QueueTab = "vendors" | "delivery_partners";

export function VerificationQueuePage() {
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState<QueueTab>("vendors");
    const [search, setSearch] = useState("");
    const [selectedVendor, setSelectedVendor] = useState<any | null>(null);
    const [selectedPartner, setSelectedPartner] = useState<any | null>(null);

    const vendorsQuery = useQuery({
        queryKey: ["admin-verification-vendors", search],
        queryFn: async () => {
            const res: any = await adminVerificationApi.getPendingVendors({
                page: 1,
                limit: 20,
                search,
            });
            return res?.data ?? res;
        },
    });

    const partnersQuery = useQuery({
        queryKey: ["admin-verification-partners", search],
        queryFn: async () => {
            const res: any = await adminVerificationApi.getPendingPartners({
                page: 1,
                limit: 20,
                search,
            });
            return res?.data ?? res;
        },
    });

    const closeDrawer = () => {
        setSelectedVendor(null);
        setSelectedPartner(null);
    };

    const vendorMutation = useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: any }) =>
            adminVerificationApi.verifyVendor(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-verification-vendors"] });
            queryClient.invalidateQueries({ queryKey: ["vendors"] });
            closeDrawer();
        },
    });

    const partnerMutation = useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: any }) =>
            adminVerificationApi.verifyPartner(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-verification-partners"] });
            queryClient.invalidateQueries({ queryKey: ["delivery-partners"] });
            closeDrawer();
        },
    });

    const openVendorDrawer = (vendor: any) => {
        setSelectedPartner(null);
        setSelectedVendor(vendor);
    };

    const openPartnerDrawer = (partner: any) => {
        setSelectedVendor(null);
        setSelectedPartner(partner);
    };

    const pendingVendors = vendorsQuery.data?.items ?? [];
    const pendingPartners = partnersQuery.data?.items ?? [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Verification Queue</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Review store setups and delivery partner documents before granting marketplace access.
                    </p>
                </div>

                <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name, email, or ID..."
                        className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs focus:border-[#524be3] focus:outline-none"
                    />
                </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-200">
                <button
                    type="button"
                    onClick={() => setActiveTab("vendors")}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition cursor-pointer ${
                        activeTab === "vendors"
                            ? "border-[#524be3] text-[#524be3]"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                    <Store className="w-4 h-4" />
                    Vendors
                    <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full text-[11px]">
                        {vendorsQuery.data?.total ?? 0}
                    </span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("delivery_partners")}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition cursor-pointer ${
                        activeTab === "delivery_partners"
                            ? "border-[#524be3] text-[#524be3]"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                >
                    <Truck className="w-4 h-4" />
                    Delivery Partners
                    <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full text-[11px]">
                        {partnersQuery.data?.total ?? 0}
                    </span>
                </button>
            </div>

            {/* Table: Pending Vendors */}
            {activeTab === "vendors" && (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                <th className="py-3 px-4">Store</th>
                                <th className="py-3 px-4">Owner &amp; Contact</th>
                                <th className="py-3 px-4">Location</th>
                                <th className="py-3 px-4">Services</th>
                                <th className="py-3 px-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {vendorsQuery.isLoading ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-slate-400">
                                        Loading pending vendor applications...
                                    </td>
                                </tr>
                            ) : pendingVendors.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-slate-400">
                                        No vendor applications awaiting verification.
                                    </td>
                                </tr>
                            ) : (
                                pendingVendors.map((v: any) => (
                                    <tr key={v.id} className="hover:bg-slate-50/70">
                                        <td className="py-3.5 px-4">
                                            <div className="flex items-center gap-3">
                                                {v.logoUrl ? (
                                                    <img
                                                        src={v.logoUrl}
                                                        alt={v.shopName}
                                                        className="w-9 h-9 rounded-full object-cover border border-slate-200"
                                                    />
                                                ) : (
                                                    <div className="w-9 h-9 rounded-full bg-emerald-50 text-[#0B5D51] font-bold flex items-center justify-center">
                                                        {v.shopName?.[0]?.toUpperCase() ?? "V"}
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-bold text-slate-900">{v.shopName}</p>
                                                    <p className="text-[11px] text-slate-500">{v.businessType}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <p className="font-medium text-slate-800">{v.ownerName}</p>
                                            <p className="text-[11px] text-slate-400">
                                                {v.email} • {v.phone}
                                            </p>
                                        </td>
                                        <td className="py-3.5 px-4 text-slate-600">
                                            {v.addresses?.[0]?.city ?? "—"}, {v.addresses?.[0]?.state ?? ""}
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <span className="bg-emerald-50 text-[#0B5D51] font-semibold px-2.5 py-0.5 rounded-full text-[11px]">
                                                {v.services?.length ?? 0} Services
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => openVendorDrawer(v)}
                                                className="inline-flex items-center gap-1.5 bg-[#524be3] hover:bg-[#433cc9] text-white font-semibold px-3.5 py-1.5 rounded-lg transition cursor-pointer"
                                            >
                                                <Eye className="w-3.5 h-3.5" /> Review
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Table: Pending Delivery Partners */}
            {activeTab === "delivery_partners" && (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                <th className="py-3 px-4">Application ID</th>
                                <th className="py-3 px-4">Partner</th>
                                <th className="py-3 px-4">Vehicle</th>
                                <th className="py-3 px-4">ID Proof</th>
                                <th className="py-3 px-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {partnersQuery.isLoading ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-slate-400">
                                        Loading pending delivery partner applications...
                                    </td>
                                </tr>
                            ) : pendingPartners.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-slate-400">
                                        No delivery partner applications awaiting verification.
                                    </td>
                                </tr>
                            ) : (
                                pendingPartners.map((p: any) => (
                                    <tr key={p.id} className="hover:bg-slate-50/70">
                                        <td className="py-3.5 px-4 font-mono font-semibold text-slate-700">
                                            {p.applicationId}
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <p className="font-bold text-slate-900">
                                                {p.firstName} {p.lastName}
                                            </p>
                                            <p className="text-[11px] text-slate-400">
                                                {p.email} • {p.phone}
                                            </p>
                                        </td>
                                        <td className="py-3.5 px-4 capitalize text-slate-700">
                                            {p.vehicle?.type ?? "—"}{" "}
                                            {p.vehicle?.registrationNumber &&
                                                `(${p.vehicle.registrationNumber})`}
                                        </td>
                                        <td className="py-3.5 px-4 text-slate-600">
                                            {p.documents?.nationalIdType ?? "Submitted"}
                                        </td>
                                        <td className="py-3.5 px-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => openPartnerDrawer(p)}
                                                className="inline-flex items-center gap-1.5 bg-[#524be3] hover:bg-[#433cc9] text-white font-semibold px-3.5 py-1.5 rounded-lg transition cursor-pointer"
                                            >
                                                <Eye className="w-3.5 h-3.5" /> Review
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Slide-Over Review Drawer */}
            <VerificationReviewDrawer
                vendor={selectedVendor}
                partner={selectedPartner}
                isSubmitting={vendorMutation.isPending || partnerMutation.isPending}
                onClose={closeDrawer}
                onApproveVendor={(id) =>
                    vendorMutation.mutate({ id, payload: { action: "approve" } })
                }
                onRejectVendor={(id, rejectionReason) =>
                    vendorMutation.mutate({ id, payload: { action: "reject", rejectionReason } })
                }
                onApprovePartner={(id) =>
                    partnerMutation.mutate({ id, payload: { action: "approve" } })
                }
                onRejectPartner={(id, payload) =>
                    partnerMutation.mutate({ id, payload: { action: "reject", ...payload } })
                }
            />
        </div>
    );
}

export default VerificationQueuePage;