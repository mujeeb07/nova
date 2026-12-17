import { useMutation } from "@tanstack/react-query";
import { deliveryOnboardingApi } from "../api/deliveryOnboardingApi";
import { useAuthStore } from "../../../store/authStore";
import type { DeliveryOnboardingFormData } from "../types/deliveryOnboarding.types";

export function useSubmitDeliveryOnboarding() {
    const updateSession = useAuthStore((s) => s.updateSession);

    return useMutation({
        mutationFn: (formData: DeliveryOnboardingFormData) =>
            deliveryOnboardingApi.submitOnboarding(formData),
        onSuccess: (res: any) => {
            const data = res?.data ?? res;
            updateSession({
                applicationId: data?.applicationId,
                verificationStatus: "under_review",
                submittedAt: data?.submittedAt ?? new Date().toISOString(),
            });
        },
    });
}