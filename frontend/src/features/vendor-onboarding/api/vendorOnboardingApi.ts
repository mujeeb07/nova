import apiClient from "../../../lib/apiClient";
import type { VendorSetupFormData } from "../types/onboarding.types";
import axios from "axios";


export const uploadVendorImageToS3 = async (file: File): Promise<string> => {
    // 1. Get presigned URL from backend
    const res: any = await apiClient.post("/api/v1/auth/vendor/upload-url", {
        fileName: file.name,
        contentType: file.type,
        folder: "vendors/onboarding",
    });

    const { uploadUrl, publicUrl } = res?.data ?? res;

    // 2. Upload binary file directly to S3
    await axios.put(uploadUrl, file, {
        headers: { "Content-Type": file.type },
    });

    return publicUrl;
};

export const vendorOnboardingApi = {
    submitOnboarding: (formData: VendorSetupFormData) => {
        const payload = {
            shopName: formData.shopName,
            businessType: formData.businessType,
            phone: formData.phone,
            email: formData.email,
            description: formData.description,
            logoUrl: formData.logoUrl,
            shopImages: formData.coverImageUrl ? [formData.coverImageUrl] : [],
            address: {
                label: "Primary Store",
                street: formData.addressLine1,
                street2: formData.addressLine2,
                city: formData.city,
                district: formData.district,
                state: formData.state,
                zipCode: formData.zipCode,
                location: {
                    type: "Point" as const,
                    coordinates: formData.coordinates, // [lng, lat]
                },
            },
            services: formData.services.map((s) => ({
                name: s.name,
                category: s.category,
                pricingModel: s.pricingModel,
                price: s.price,
                estimatedHours:
                    s.estCompletionUnit === "Days"
                        ? s.estCompletionValue * 24
                        : s.estCompletionValue,
                tags: s.tags ?? [],
            })),
            dailyOrderCapacity: formData.dailyLaundryCapacityKg,
            dailyItemCapacity: formData.dailyItemCapacity,
            autoPauseWhenFull: formData.pauseWhenCapacityReached,
            workingHours: {
                schedule: formData.schedule.map(({ day, isOpen, openTime, closeTime }) => ({
                    day,
                    isOpen,
                    openTime,
                    closeTime,
                })),
                specialClosures: formData.specialClosures,
            },
            bankDetails: {
                accountHolderName: formData.accountHolderName,
                accountNumber: formData.accountNumber,
                ifscCode: formData.ifscCode,
                bankName: formData.bankName,
                branchName: formData.branchName,
                upiId: formData.upiId || undefined,
            },
        };
        console.log("Payload:",payload);
        return apiClient.post("/api/v1/auth/vendor/onboarding", payload);
    },

    getVendorProfile: () => apiClient.get("/api/v1/auth/me"),
};