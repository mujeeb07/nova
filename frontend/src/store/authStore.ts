import { create } from "zustand";
import type { Role } from "../config/roleConfig";

export type VerificationStatus = "unsubmitted" | "under_review" | "verified" | "rejected";

export interface PartnerVerificationSections {
    personalInfo: "pending" | "verified" | "needs_update";
    contactInfo: "pending" | "verified" | "needs_update";
    vehicleInfo: "pending" | "verified" | "needs_update";
    vehicleDocument: "pending" | "verified" | "needs_update";
}

export interface Session { 
    role: Role; 
    accountId: string; 
    applicationId?: string;
    name: string;
    email?: string;
    phone?: string;
    profileImage: string | null;
    verificationStatus?: VerificationStatus;
    rejectionTitle?: string | null;
    rejectionReason?: string | null;
    verificationSections?: PartnerVerificationSections;
    submittedAt?: string;
}

interface AuthState {
    session: Session | null;
    isChecking: boolean;
    setSession: (data: any, role: Role) => void;
    updateSession: (patch: Partial<Session>) => void;
    clearSession: () => void;
    setChecking: (v: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    session: null,
    isChecking: true,
    setSession: (data, role) => {
        const account = data.admin ?? data.user ?? data.vendor ?? data.deliveryPartner ?? data.partner;

        set({
            session: account
                ? {
                    role,
                    accountId: account.id,
                    applicationId: account.applicationId,
                    name: 
                        account.name ?? 
                        account.shopName ?? 
                        `${account.firstName ?? ""} ${account.lastName ?? ""}`.trim(),
                    email: account.email,
                    phone: account.phone,
                    profileImage: account.profileImage || account.logoUrl || null,
                    verificationStatus: account.verificationStatus,
                    rejectionTitle: account.verification?.rejectionTitle ?? null,
                    rejectionReason: 
                        account.rejectionReason ??
                        account.verification?.rejectionReason ??
                        null,
                    verificationSections: account.verification?.sessions,
                    submittedAt: account.submittedAt ?? account.verification?.submittedAt,
                }
                : null,
        });
    },
    updateSession: (patch) =>
        set((state) => ({
            session: state.session ? { ...state.session, ...patch } : null,
        })),
    clearSession: () => set({ session: null }),
    setChecking: (v) => set({ isChecking: v }),
}));


