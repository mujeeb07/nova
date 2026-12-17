import type { IVendorRepository } from "../../../../domain/repositories/vendors/IVendorRepository";
import type { IVendorRegisterUseCase } from "../../../interfaces/vendors/IVendorUseCase";
import type { VendorRegisterInputDTO } from "../../../dtos/vendors/vendor.dto";
import type { IKeyValueRepository } from "../../../../domain/repositories/key_value/IOtpRepository";
import { IPasswordService } from "../../../integrations/IPasswordService";
import { generateOtp } from "../../../../utils/generateOtp";
import { OTP_CONFIG } from "../../../../config/otp_config";
import { queueEmail } from "../../../../infrastructure/queues/emailQueue";
import { AppError } from "../../../../utils/errors/AppError";
import { OtpCooldownResult } from "../../shared/auth/ForgotPasswordUseCase";


export class VendorRegisterUseCase implements IVendorRegisterUseCase {
    private readonly COOLDOWN_SECONDS = 60;
    constructor(
        private _vendorRepository: IVendorRepository,
        private _passwordService: IPasswordService,
        private _keyValueService: IKeyValueRepository
    ){};

    async execute(input: VendorRegisterInputDTO): Promise<OtpCooldownResult> {
        const { email, ownerName, password, phone, shopName } = input;
        if(!password) throw new AppError("Password is required", 400);
        if(!shopName) throw new AppError("Shop name is required", 400);
        if(!phone) throw new AppError("Phone is required", 400);
        if(!ownerName) throw new AppError("Owner name is required", 400);
        if(!email) throw new AppError("Email is required", 400);

        const normalizedEmail = email.toLowerCase().trim();
        const cooldownKey = `otp:register:vendor:cooldown:${normalizedEmail}`;

        if(await this._keyValueService.get(cooldownKey)) {
            throw new AppError("Please wait before requesting another OTP", 429);
        }

        const existing = await this._vendorRepository.findByEmail(email);

        if (existing) throw new AppError("Vendor already exists. Please login.", 409);

        const hashed = await this._passwordService.hash(password);
        const otp = generateOtp();
        const TTL_SECONDS = Math.floor(OTP_CONFIG.EXPIRY_MS / 1000);
        const pendingVendorData = { email, ownerName, password: hashed, phone, shopName };
        const otpExpiresAt = new Date(Date.now() + OTP_CONFIG.EXPIRY_MS);

        // saving to redis
        await this._keyValueService.set(
            `pending:register:vendor:${email}`,
            JSON.stringify({ ...pendingVendorData, otp }),
            TTL_SECONDS
        );

        const resendAvailableAt = new Date(
            Date.now() + this.COOLDOWN_SECONDS * 60 * 1000
        ).toISOString();

        await this._keyValueService.set(cooldownKey, resendAvailableAt, this.COOLDOWN_SECONDS);
        await queueEmail({ email, otp });
        
        return { 
            resendAvailableAt,
            cooldownSeconds: this.COOLDOWN_SECONDS,
            expiresInSeconds: TTL_SECONDS
        }
    }
}