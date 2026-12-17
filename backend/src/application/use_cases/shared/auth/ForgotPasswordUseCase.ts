import type { IPasswordResettable } from "../../../../domain/repositories/shared/IPasswordResettable";
import type { IKeyValueRepository } from "../../../../domain/repositories/key_value/IOtpRepository";
import { generateOtp } from "../../../../utils/generateOtp";
import { OTP_CONFIG } from "../../../../config/otp_config";
import { queueEmail } from "../../../../infrastructure/queues/emailQueue";
import { AppError } from "../../../../utils/errors/AppError";



export interface OtpCooldownResult {
    resendAvailableAt: string;
    cooldownSeconds: number;
    expiresInSeconds: number;
}


export class ForgotPasswordUseCase {
    private readonly COOLDOWN_SECONDS = 60;
    constructor(
        private _resettableRepository: IPasswordResettable,
        private _keyValueService: IKeyValueRepository,
        private _sendOtpEmail: (email: string, otp: string) => Promise<void>,
        private _cacheKeyPrefix: string
    ){};

    async execute(rawEmail: string): Promise<OtpCooldownResult> {
        const email = rawEmail.toLocaleLowerCase().trim();
        const cooldownKey = `${this._cacheKeyPrefix}:cooldown:${email}`;

        // Blocks the resend
        const activeCooldown = await this._keyValueService.get(cooldownKey);
        if (activeCooldown) {
            throw new AppError("Please wait before requesting another OTP", 429);
        }
        
        const ttl = Math.floor(OTP_CONFIG.EXPIRY_MS / 1000);
        const resendAvailableAt = new Date(
            Date.now() + this.COOLDOWN_SECONDS * 1000
        ).toISOString();

        await this._keyValueService.set(cooldownKey, resendAvailableAt, this.COOLDOWN_SECONDS);

        const accountId = await this._resettableRepository.findAccountByEmail(email);
        
        if(!accountId) {
            return {
                resendAvailableAt,
                cooldownSeconds: this.COOLDOWN_SECONDS,
                expiresInSeconds: ttl,
            };
        }

        const otp = generateOtp();
        await this._keyValueService.set(`${this._cacheKeyPrefix}:otp:${email}`, otp, ttl);
        console.log("queuing...")
        await queueEmail({ email, otp });

        return {
            resendAvailableAt,
            cooldownSeconds: this.COOLDOWN_SECONDS,
            expiresInSeconds: ttl,
        }
    }

}