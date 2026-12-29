import apiClient from "../../../lib/apiClient";

export type SectionState = "pending" | "verified" | "needs_update";

export interface PartnerSections {
    personalInfo: SectionState;
    contactInfo: SectionState;
    vehicleInfo: SectionState;
    vehicleDocument: SectionState;
}

export const adminVerificationApi = {
    getPendingVendors: (params: { page?: number; limit?: number; search?: string }) =>
        apiClient.get("/api/v1/admin/verification/vendors", { params }),

    verifyVendor: (
        vendorId: string,
        payload: {
            action: "approve" | "reject";
            rejectionReason?: string;
        }
    ) => apiClient.patch(`/api/v1/admin/verification/vendors/${vendorId}`, payload),

    getPendingPartners: (params: { page?: number; limit?: number; search?: string }) =>
        apiClient.get("/api/v1/admin/verification/delivery-partners", { params }),

    verifyPartner: (
        partnerId: string,
        payload: {
            action: "approve" | "reject";
            rejectionTitle?: string;
            rejectionReason?: string;
            sections?: Partial<PartnerSections>;
        }
    ) => apiClient.patch(`/api/v1/admin/verification/delivery-partners/${partnerId}`, payload),
};