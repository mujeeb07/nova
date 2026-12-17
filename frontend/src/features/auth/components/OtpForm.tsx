import React, { useState } from "react";
import { useVerifyOtp } from "../hooks/useVerifyOtp";
import { OtpInput } from "./OtpInput";
import type { RoleConfig } from "../../../config/roleConfig";
import { useMutation } from "@tanstack/react-query";
import { createAuthApi } from "../api/authApi";
import { OtpResendTimer } from "./OtpResendTimer";

interface OtpFormProps {
    config: RoleConfig;
    email: string;
    onSuccess: (data: any) => void;
}

export function OtpForm({ config, email, onSuccess }: OtpFormProps) {
    const [otp, setOtp] = useState("");
    const [resendError, setResendError] = useState("");

    const authApi = createAuthApi(config.apiBasePath);
    const storageKey = `otp_register_${config.role}_${email.toLowerCase().trim()}`;

    const { mutate: verifyOtp, isPending, error } = useVerifyOtp(config.apiBasePath);
    const { mutateAsync: resendOtp, isPending: isResending } = useMutation({
        mutationFn: () => authApi.resendOtp({ email }),
        onSuccess: () => setResendError(""),
        onError: (err: any) => setResendError(err?.message ?? "Failed to resend OTP"),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setResendError("");
        verifyOtp(
            { email, otp },
            {
                onSuccess: (data) => {
                    sessionStorage.removeItem(storageKey);
                    onSuccess(data);
                },
            }
        );
    };

    const handleResend = async () => {
        try {
            return await resendOtp();
        } catch(err) {
            // Handled via onError above
            console.log(err)
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-slate-500 text-center">
                We sent a code to <span className="font-semibold text-slate-700">{email}</span>
            </p>

            <OtpInput value={otp} onChange={setOtp} ringColor={config.theme.ring} />

            {resendError && <p className="text-xs text-red-600 text-center">{resendError}</p>}
            {error && <p className="text-xs text-red-600 text-center">{(error as Error).message}</p>}

            <button
                type="submit"
                disabled={isPending || otp.length !== 6}
                style={{ backgroundColor: config.theme.primary }}
                className="w-full text-white text-sm font-semibold py-2.5 rounded-lg shadow-sm disabled:opacity-60 transition-opacity cursor-pointer"
            >
                {isPending ? "Verifying..." : "Verify OTP"}
            </button>

            <OtpResendTimer
                storageKey={storageKey}
                onResend={handleResend}
                isResending={isResending}
                accentColor={config.theme.primary}
            />
        </form>
    );
}