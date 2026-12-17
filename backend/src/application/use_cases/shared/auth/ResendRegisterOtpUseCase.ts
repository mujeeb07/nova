import type { IKeyValueRepository } from "../../../../domain/repositories/key_value/IOtpRepository";
import { generateOtp } from "../../../../utils/generateOtp";
import { OTP_CONFIG } from "../../../../config/otp_config";
import { queueEmail } from "../../../../infrastructure/queues/emailQueue";
import { AppError } from "../../../../utils/errors/AppError";
import type { OtpCooldownResult } from "./ForgotPasswordUseCase";

export class ResendRegisterOtpUseCase {
    private readonly COOLDOWN_SECONDS = 60;

    constructor(
        private readonly _keyValueRepo: IKeyValueRepository,
        private readonly _registerPrefix: string
    ) {}

    async execute(rawEmail: string): Promise<OtpCooldownResult> {
        const email = rawEmail.toLowerCase().trim();
        const pendingKey = `${this._registerPrefix}:${email}`;
        const cooldownKey = `${this._registerPrefix}:cooldown:${email}`;

        // 1. Check 60-second cooldown
        const activeCooldown = await this._keyValueRepo.get(cooldownKey);
        if (activeCooldown) {
            throw new AppError("Please wait before requesting another OTP", 429);
        }

        // 2. Ensure pending registration session still exists in Redis
        const cachedData = await this._keyValueRepo.get(pendingKey);
        if (!cachedData) {
            throw new AppError("Registration session expired. Please register again.", 400);
        }

        // 3. Rotate OTP & reset 5-minute TTL
        const pending = JSON.parse(cachedData);
        const newOtp = generateOtp();
        const ttl = Math.floor(OTP_CONFIG.EXPIRY_MS / 1000); // 300s (5 mins)

        await this._keyValueRepo.set(
            pendingKey,
            JSON.stringify({ ...pending, otp: newOtp }),
            ttl
        );

        // 4. Set new 60s cooldown & queue email
        const resendAvailableAt = new Date(
            Date.now() + this.COOLDOWN_SECONDS * 1000
        ).toISOString();
        await this._keyValueRepo.set(cooldownKey, resendAvailableAt, this.COOLDOWN_SECONDS);

        await queueEmail({ email, otp: newOtp });

        return {
            resendAvailableAt,
            cooldownSeconds: this.COOLDOWN_SECONDS,
            expiresInSeconds: ttl,
        };
    }
}