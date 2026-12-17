import React from "react";
import { RefreshCw } from "lucide-react";
import { useOtpCountdown } from "../hooks/useOtpCountdown";

interface OtpResendTimerProps {
    storageKey: string; // e.g., `otp_register_${role}_${email}` or `otp_forgot_${role}_${email}`
    onResend: () => Promise<{ resendAvailableAt?: string } | void>;
    isResending?: boolean;
    accentColor?: string;
}

export const OtpResendTimer: React.FC<OtpResendTimerProps> = ({
    storageKey,
    onResend,
    isResending = false,
    accentColor = "#007BFF",
}) => {
    const { formattedTime, canResend, restart } = useOtpCountdown({
        storageKey,
        initialSeconds: 60,
    });

    const handleResendClick = async () => {
        if (!canResend || isResending) return;
        const result = await onResend();
        restart(result?.resendAvailableAt, 60);
    };

    return (
        <div className="flex items-center justify-between text-xs pt-2">
            <span className="text-slate-500">Didn&apos;t receive the code?</span>

            {canResend ? (
                <button
                    type="button"
                    onClick={handleResendClick}
                    disabled={isResending}
                    style={{ color: accentColor }}
                    className="inline-flex items-center gap-1 font-semibold hover:underline disabled:opacity-50 cursor-pointer"
                >
                    <RefreshCw className={`w-3 h-3 ${isResending ? "animate-spin" : ""}`} />
                    {isResending ? "Sending..." : "Resend OTP"}
                </button>
            ) : (
                <span className="font-mono font-semibold text-slate-500">
                    Resend in {formattedTime}
                </span>
            )}
        </div>
    );
};