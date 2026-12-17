import { useEffect, useCallback, useState } from "react";

interface UseOtpCountdownOptions {
    storageKey: string;
    initialSeconds?: number;
}


export function useOtpCountdown({ storageKey, initialSeconds = 60 }: UseOtpCountdownOptions) {
    const calculateRemaining = useCallback(() => {
        const savedTarget = sessionStorage.getItem(storageKey);
        if (!savedTarget) return 0;
        const diffMs = new Date(savedTarget).getTime() - Date.now();
        return diffMs > 0 ? Math.ceil(diffMs / 1000) : 0;
    }, [storageKey]);

    const [secondsLeft, setSecondsLeft] = useState<number>(() => {
        const existing = calculateRemaining();
        if (existing > 0) return existing;

        // First visit after sending OTP: initialize target timestamp
        const target = new Date(Date.now() + initialSeconds * 1000).toISOString();
        sessionStorage.setItem(storageKey, target);
        return initialSeconds;
    });

    useEffect(() => {
        if (secondsLeft <= 0) return;

        const timer = window.setInterval(() => {
            const remaining = calculateRemaining();
            setSecondsLeft(remaining);
            if (remaining <= 0) {
                window.clearInterval(timer);
            }
        }, 1000);

        return () => window.clearInterval(timer);
    }, [secondsLeft, calculateRemaining]);

    const restart = useCallback(
        (serverResendAvailableAt?: string, fallbackSeconds = initialSeconds) => {
            const target =
                serverResendAvailableAt ??
                new Date(Date.now() + fallbackSeconds * 1000).toISOString();
            sessionStorage.setItem(storageKey, target);
            setSecondsLeft(calculateRemaining());
        },
        [storageKey, initialSeconds, calculateRemaining]
    );

    const formattedTime = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(
        secondsLeft % 60
    ).padStart(2, "0")}`;

    return {
        secondsLeft,
        formattedTime,
        canResend: secondsLeft === 0,
        restart,
    };
}