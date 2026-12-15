import { randomInt } from "node:crypto";
import type { IDeliveryPartnerRepository } from "../../../../domain/repositories/deliveryPartner/IDeliveryPartnerRepository";
import type { IKeyValueRepository } from "../../../../domain/repositories/key_value/IOtpRepository";
import type { IPasswordService } from "../../../integrations/IPasswordService";
import type { DeliveryPartnerRegisterInputDTO } from "../../../dtos/delivery_partner/deliveryPartner.dto";
import { AppError } from "../../../../utils/errors/AppError";

export class DeliveryPartnerRegisterUseCase {
    constructor(
        private readonly _partnerRepo: IDeliveryPartnerRepository,
        private readonly _passwordService: IPasswordService,
        private readonly _keyValueRepo: IKeyValueRepository,
        private readonly _sendOtpEmail: (email: string, otp: string) => Promise<void>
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

    async execute(input: DeliveryPartnerRegisterInputDTO): Promise<{ email: string }> {
        const email = input.email.toLowerCase().trim();
        const phone = input.phone.trim();

        const validDob = this.validateAge18Plus(input.dob);

        const existingEmail = await this._partnerRepo.findByEmail(email);
        if (existingEmail) throw new AppError("Email is already registered", 409);

        const existingPhone = await this._partnerRepo.findByPhone(phone);
        if (existingPhone) throw new AppError("Phone number is already registered", 409);

        const passwordHash = await this._passwordService.hash(input.password);
        const otp = String(randomInt(100000, 999999));

        await this._keyValueRepo.set(
            `pending:register:delivery_partner:${email}`,
            JSON.stringify({
                firstName: input.firstName.trim(),
                lastName: input.lastName.trim(),
                dob: validDob.toISOString(),
                email,
                phone,
                countryCode: input.countryCode ?? "+91",
                passwordHash,
                otp,
            }),
            600 // 10 minutes
        );

        await this._sendOtpEmail(email, otp);
        return { email };
    }
}