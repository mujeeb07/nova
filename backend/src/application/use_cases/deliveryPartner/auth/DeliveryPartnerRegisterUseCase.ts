import type { IDeliveryPartnerRepository } from "../../../../domain/repositories/deliveryPartner/IDeliveryPartnerRepository";
import type { IKeyValueRepository } from "../../../../domain/repositories/key_value/IOtpRepository";
import type { IPasswordService } from "../../../integrations/IPasswordService";
import type { DeliveryPartnerRegisterInputDTO } from "../../../dtos/delivery_partner/deliveryPartner.dto";
import { AppError } from "../../../../utils/errors/AppError";
import { generateOtp } from "../../../../utils/generateOtp";
import { queueEmail } from "../../../../infrastructure/queues/emailQueue";
import { OTP_CONFIG } from "../../../../config/otp_config";
import { OtpCooldownResult } from "../../shared/auth/ForgotPasswordUseCase";

export class DeliveryPartnerRegisterUseCase {
    private readonly COOLDOWN_SECONDS = 60;
    constructor(
        private readonly _partnerRepo: IDeliveryPartnerRepository,
        private readonly _passwordService: IPasswordService,
        private readonly _keyValueService: IKeyValueRepository,
    ) {}

    private validateAge18Plus(dobString: string): Date {
        const dob = new Date(dobString);
        if (Number.isNaN(dob.getTime())) {
            throw new AppError("Invalid Date of Birth", 400);
        }

        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const m = today.getMonth() - dob.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
            age--;
        }

        if (age < 18) {
            throw new AppError("You must be at least 18 years old to register as a delivery partner", 400);
        }
        return dob;
    }

    async execute({firstName, lastName, dob, email, phone, password, countryCode }: DeliveryPartnerRegisterInputDTO): Promise<OtpCooldownResult> {
        if(!firstName) throw new AppError("First name is required", 400);
        if(!lastName) throw new AppError("Last name is required", 400);
        if(!dob) throw new AppError("DOB is required", 400);
        if(!email) throw new AppError("Email is required", 400);
        if(!phone) throw new AppError("Phone number is required", 400);
        if(!password) throw new AppError("Password is required", 400);

        const validDob = this.validateAge18Plus(dob);

        const normalizedEmail = email.toLowerCase().trim();
        const cooldownKey = `otp:register:delivery:cooldown:${normalizedEmail}`;
        
        if(await this._keyValueService.get(cooldownKey)) {
            throw new AppError("Please wait before requesting another OTP", 429);
        }

        const existingEmail = await this._partnerRepo.findByEmail(email);
        if (existingEmail) throw new AppError("Email is already registered", 409);

        const existingPhone = await this._partnerRepo.findByPhone(phone);
        if (existingPhone) throw new AppError("Phone number is already registered", 409);

        const passwordHash = await this._passwordService.hash(password);
        const otp = generateOtp();
        const TTL_SECONDS = Math.floor(OTP_CONFIG.EXPIRY_MS / 1000);

        // saving to redis
        await this._keyValueService.set(
            `pending:register:delivery_partner:${email}`,
            JSON.stringify({
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                dob: validDob.toISOString(),
                email,
                phone,
                countryCode: countryCode ?? "+91",
                passwordHash,
                otp,
            }),
            TTL_SECONDS // 5 minutes
        );

        const resendAvailableAt = new Date(
            Date.now() + this.COOLDOWN_SECONDS * 60 * 1000
        ).toISOString();

        await this._keyValueService.set(cooldownKey, resendAvailableAt, this.COOLDOWN_SECONDS);
        await queueEmail({ email: normalizedEmail, otp});
        
        return { 
            resendAvailableAt,
            cooldownSeconds: this.COOLDOWN_SECONDS,
            expiresInSeconds: TTL_SECONDS
         };
    }
}