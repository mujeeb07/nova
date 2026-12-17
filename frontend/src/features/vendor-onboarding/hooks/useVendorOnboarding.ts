import { useMutation } from "@tanstack/react-query";
import { vendorOnboardingApi } from "../api/vendorOnboardingApi";
import { useAuthStore } from "../../../store/authStore";
import type { VendorSetupFormData } from "../types/onboarding.types";

export function useSubmitVendorOnboarding() {
    const updateSession = useAuthStore((s) => s.updateSession);

    return useMutation({
        mutationFn: (formData: VendorSetupFormData) =>
            vendorOnboardingApi.submitOnboarding(formData),
        onSuccess: (res: any, formData) => {
            const data = res?.data ?? res;
            updateSession({
                name: data?.shopName ?? formData.shopName,
                profileImage: formData.logoUrl || null,
                verificationStatus: "under_review",
                submittedAt: data?.submittedAt ?? new Date().toISOString(),
            });
        },
    });
}