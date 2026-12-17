import type { IUserRepository } from "../../../../domain/repositories/users/IUserRepository";
import type { IUserRegisterUseCase } from "../../../interfaces/users/IUserUseCase";
import type { UserRegisterInputDTO } from "../../../dtos/users/user.dto";
import type { IKeyValueRepository } from "../../../../domain/repositories/key_value/IOtpRepository";
import { IPasswordService } from "../../../integrations/IPasswordService";
import { generateOtp } from "../../../../utils/generateOtp";
import { OTP_CONFIG } from "../../../../config/otp_config";
import { queueEmail } from "../../../../infrastructure/queues/emailQueue";
import { AppError } from "../../../../utils/errors/AppError";
import type { OtpCooldownResult } from "../../shared/auth/ForgotPasswordUseCase";

export class UserRegisterUseCase implements IUserRegisterUseCase {
    private readonly COOLDOWN_SECONDS = 60;
    constructor(
        private _userRepository: IUserRepository,
        private _passwordService: IPasswordService,
        private _keyValueService: IKeyValueRepository
    ) {};

    async execute({ name, email, password }: UserRegisterInputDTO ): Promise<OtpCooldownResult> {
        if(!name) throw new AppError("Name is required", 400);
        if(!email) throw new AppError("Email is required", 400);
        if(!password) throw new AppError("Password is required", 400);

        const normalizedEmail = email.toLowerCase().trim();
        const cooldownKey = `otp:register:user:cooldown:${normalizedEmail}`;

        if(await this._keyValueService.get(cooldownKey)) {
            throw new AppError("Please wait before requesting another OTP", 429);
        }

        const existing = await this._userRepository.findByEmail(email);
        if(existing?.status) throw new AppError("conflict, user already exist. please login", 409);

        const hashed = await this._passwordService.hash(password); 
        const otp = generateOtp();
        const TTL_SECONDS = Math.floor(OTP_CONFIG.EXPIRY_MS / 1000);
        const pendingUserData = { name, email, password: hashed };
        
        // saving the user metadata into redis.
        await this._keyValueService.set(
            `otp:register:user:${email}`,
            JSON.stringify({ ...pendingUserData, otp }),
            TTL_SECONDS // 5 minutes
        );

        // seting 60s resend cooldown lock.
        const resendAvailableAt = new Date(
            Date.now() + this.COOLDOWN_SECONDS * 60 * 1000
        ).toISOString();

        await this._keyValueService.set(cooldownKey, resendAvailableAt, this.COOLDOWN_SECONDS);
        await queueEmail({email: normalizedEmail, otp});

        return {
            resendAvailableAt,
            cooldownSeconds: this.COOLDOWN_SECONDS,
            expiresInSeconds: TTL_SECONDS,
        };
    }
}