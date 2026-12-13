import { create } from "zustand";
import type { Role } from "../config/roleConfig";

export type VerificationStatus = "unsubmitted" | "under_review" | "verified" | "rejected";

export interface Session { 
    role: Role; 
    accountId: string; 
    name: string;
    email?: string;
    phone?: string;
    profileImage: string | null;
    verificationStatus?: VerificationStatus;
    rejectionReason?: string | null;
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
        const account = data.admin ?? data.user ?? data.vendor;

        set({
            session: account
                ? {
                    role,
                    accountId: account.id,
                    name: account.name ?? account.shopName ?? "",
                    email: account.email,
                    phone: account.phone,
                    profileImage: account.profileImage || account.logoUrl || null,
                    verificationStatus: account.verificationStatus,
                    rejectionReason: account.rejectionReason ?? null,
                    submittedAt: account.submittedAt,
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


