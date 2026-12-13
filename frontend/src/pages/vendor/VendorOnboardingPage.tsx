import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import {
  useSubmitVendorOnboarding,
} from "../../features/vendor-onboarding/hooks/useVendorOnboarding";
import { vendorOnboardingApi } from "../../features/vendor-onboarding/api/vendorOnboardingApi";
import type { VendorSetupFormData } from "../../features/vendor-onboarding/types/onboarding.types";

import { 
    SetupLayout,
    Step1BusinessProfile,
    Step2LocationSetup,
    Step3ServicesSetup,
    Step4CapacitySetup,
    Step5OperatingHours,
    Step6PayoutDetails,
    Step7ReviewSubmit,
    VerificationStatusPage
} from "../../features/vendor-onboarding/components";

const INITIAL_DATA: VendorSetupFormData = {
  shopName: "",
  businessType: "Laundry Service",
  phone: "",
  email: "",
  description: "",
  coverImageUrl: "",
  logoUrl: "",
  addressLine1: "",
  addressLine2: "",
  city: "Kochi",
  district: "Ernakulam",
  state: "Kerala",
  zipCode: "682304",
  coordinates: [76.3183, 9.939], // [lng, lat]
  services: [
    {
      id: "default-1",
      name: "WASH & FOLD",
      category: "Daily Wear & Linens",
      pricingModel: "PER_KG",
      price: 30,
      estCompletionValue: 24,
      estCompletionUnit: "Hours",
      tags: ["Shirts", "Pants", "Towels"],
    },
    {
      id: "default-2",
      name: "DRY CLEANING",
      category: "Premium & Delicates",
      pricingModel: "PER_ITEM",
      price: 80,
      estCompletionValue: 48,
      estCompletionUnit: "Hours",
      tags: ["Suits", "Dresses", "Blankets"],
    },
  ],
  dailyLaundryCapacityKg: 100,
  dailyItemCapacity: 250,
  pauseWhenCapacityReached: true,
  schedule: [
    { day: "monday", label: "Monday", isOpen: true, openTime: "09:00", closeTime: "20:00" },
    { day: "tuesday", label: "Tuesday", isOpen: true, openTime: "09:00", closeTime: "20:00" },
    { day: "wednesday", label: "Wednesday", isOpen: true, openTime: "09:00", closeTime: "20:00" },
    { day: "thursday", label: "Thursday", isOpen: true, openTime: "09:00", closeTime: "20:00" },
    { day: "friday", label: "Friday", isOpen: true, openTime: "09:00", closeTime: "20:00" },
    { day: "saturday", label: "Saturday", isOpen: true, openTime: "10:00", closeTime: "18:00" },
    { day: "sunday", label: "Sunday", isOpen: false, openTime: "09:00", closeTime: "18:00" },
  ],
  specialClosures: [],
  accountHolderName: "",
  accountNumber: "",
  confirmAccountNumber: "",
  ifscCode: "",
  bankName: "",
  branchName: "",
  upiId: "",
  isBankVerified: false,
  agreedToTerms: false,
};

const STEP_SUBTITLES: Record<number, string> = {
  1: "BUSINESS PROFILE",
  2: "Location Setup",
  3: "Services Setup",
  4: "Capacity Setup",
  5: "Operating Hours",
  6: "Payout Details",
  7: "100% COMPLETED",
};

export const VendorOnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const session = useAuthStore((s) => s.session);
  const setSession = useAuthStore((s) => s.setSession);

  const draftKey = `vendor_onboarding_draft_${session?.accountId ?? "guest"}`;

  // Restore saved draft from sessionStorage if available
  const [step, setStep] = useState<number>(() => {
    try {
      const saved = sessionStorage.getItem(`${draftKey}_step`);
      return saved ? Number(saved) : 1;
    } catch {
      return 1;
    }
  });

  const [formData, setFormData] = useState<VendorSetupFormData>(() => {
    try {
      const saved = sessionStorage.getItem(draftKey);
      return saved ? { ...INITIAL_DATA, ...JSON.parse(saved) } : INITIAL_DATA;
    } catch {
      return INITIAL_DATA;
    }
  });

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isRefreshingStatus, setIsRefreshingStatus] = useState(false);

  const { mutateAsync: submitOnboarding, isPending: isSubmitting } =
    useSubmitVendorOnboarding();

  // Pre-fill known vendor details from authStore on mount/hydration
  useEffect(() => {
    if (!session) return;
    setFormData((prev) => ({
      ...prev,
      shopName: prev.shopName || session.name || "",
      email: prev.email || session.email || "",
      phone: prev.phone || session.phone || "",
      logoUrl: prev.logoUrl || session.profileImage || "",
    }));
  }, [session]);

  // Persist draft progress automatically across steps
  useEffect(() => {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(formData));
      sessionStorage.setItem(`${draftKey}_step`, String(step));
    } catch {
      // Ignore storage quota errors
    }
  }, [formData, step, draftKey]);

  const updateFields = (fields: Partial<VendorSetupFormData>) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  };

  const handleSaveAndExit = () => {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(formData));
      sessionStorage.setItem(`${draftKey}_step`, String(step));
    } catch {
      // Ignore storage errors
    }
    navigate("/vendor/home");
  };

  const handleFinalSubmit = async () => {
    setSubmitError(null);
    try {
      await submitOnboarding(formData);
      // Clear draft once submitted
      sessionStorage.removeItem(draftKey);
      sessionStorage.removeItem(`${draftKey}_step`);
    } catch (err: any) {
      setSubmitError(
        err?.message ?? "Failed to submit store setup. Please check all fields and try again."
      );
    }
  };

  const handleRefreshStatus = async () => {
    setIsRefreshingStatus(true);
    try {
      const res: any = await vendorOnboardingApi.getVendorProfile();
      const data = res?.data ?? res;
      setSession(data, "vendor");
    } catch {
      // Ignore transient errors
    } finally {
      setIsRefreshingStatus(false);
    }
  };

  // If already submitted & under review, show VerificationStatusPage directly
  if (session?.verificationStatus === "under_review") {
    const formattedDate = session.submittedAt
      ? new Date(session.submittedAt).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

    return (
      <VerificationStatusPage
        businessName={session.name || formData.shopName || "Your Store"}
        email={session.email || formData.email || ""}
        applicationId={`NV-${(session.accountId || "VND").slice(-6).toUpperCase()}`}
        submittedDate={formattedDate}
        onRefreshStatus={handleRefreshStatus}
        onBack={() => navigate("/vendor/home")}
      />
    );
  }

  return (
    <SetupLayout
      currentStep={step}
      stepSubtitle={STEP_SUBTITLES[step]}
      onSaveAndExit={handleSaveAndExit}
    >
      {/* Rejection Banner if vendor was previously rejected and is re-submitting */}
      {session?.verificationStatus === "rejected" && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          <p className="font-bold">Your previous application was rejected</p>
          {session.rejectionReason && (
            <p className="mt-1">Reason: {session.rejectionReason}</p>
          )}
          <p className="mt-1 text-red-700">
            Please review and update your store information below, then re-submit for verification.
          </p>
        </div>
      )}

      {submitError && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
          {submitError}
        </div>
      )}

      {step === 1 && (
        <Step1BusinessProfile
          data={formData}
          onChange={updateFields}
          onNext={() => setStep(2)}
          onBack={() => navigate("/vendor/home")}
        />
      )}
      {step === 2 && (
        <Step2LocationSetup
          data={formData}
          onChange={updateFields}
          onNext={() => setStep(3)}
          onBack={() => setStep(1)}
        />
      )}
      {step === 3 && (
        <Step3ServicesSetup
          data={formData}
          onChange={updateFields}
          onNext={() => setStep(4)}
          onBack={() => setStep(2)}
        />
      )}
      {step === 4 && (
        <Step4CapacitySetup
          data={formData}
          onChange={updateFields}
          onNext={() => setStep(5)}
          onBack={() => setStep(3)}
        />
      )}
      {step === 5 && (
        <Step5OperatingHours
          data={formData}
          onChange={updateFields}
          onNext={() => setStep(6)}
          onBack={() => setStep(4)}
        />
      )}
      {step === 6 && (
        <Step6PayoutDetails
          data={formData}
          onChange={updateFields}
          onNext={() => setStep(7)}
          onBack={() => setStep(5)}
        />
      )}
      {step === 7 && (
        <Step7ReviewSubmit
          data={formData}
          onChange={updateFields}
          onJumpToStep={(targetStep) => setStep(targetStep)}
          onSubmit={handleFinalSubmit}
          onBack={() => setStep(6)}
          isSubmitting={isSubmitting}
        />
      )}
    </SetupLayout>
  );
};

export default VendorOnboardingPage;