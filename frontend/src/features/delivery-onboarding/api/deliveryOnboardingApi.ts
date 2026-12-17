import axios from "axios";
import apiClient from "../../../lib/apiClient";
import type { DeliveryOnboardingFormData } from "../types/deliveryOnboarding.types";

export const uploadPartnerDocumentToS3 = async (file: File): Promise<string> => {
    const res: any = await apiClient.post("/api/v1/auth/delivery-partner/upload-url", {
        fileName: file.name,
        contentType: file.type,
    });
    const { uploadUrl } = res?.data ?? res;

    await axios.put(uploadUrl, file, {
        headers: { "Content-Type": file.type },
    });

    return uploadUrl.split("?")[0];
};

export const deliveryOnboardingApi = {
    submitOnboarding: (formData: DeliveryOnboardingFormData) => {
        const isMotorized = formData.vehicleType !== "bicycle";

        const payload = {
            vehicle: {
                type: formData.vehicleType,
                ...(isMotorized && {
                    registrationNumber: formData.registrationNumber,
                    make: formData.make,
                    model: formData.model,
                    color: formData.color,
                    rcDocUrl: formData.rcDocUrl || undefined,
                }),
            },
            documents: {
                nationalIdType: formData.nationalIdType,
                nationalIdUrl: formData.nationalIdUrl,
                ...(isMotorized && formData.drivingLicenseUrl
                    ? { drivingLicenseUrl: formData.drivingLicenseUrl }
                    : {}),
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

        return apiClient.post("/api/v1/auth/delivery-partner/onboarding", payload);
    },

    getProfile: () => apiClient.get("/api/v1/auth/me"),
};