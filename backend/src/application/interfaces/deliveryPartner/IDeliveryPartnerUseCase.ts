import { IDeliveryPartner } from "../../../domain/entities/delivery_partner/IDeliveryPartner";
import { 
    DeliveryPartnerRegisterInputDTO,
    DeliveryPartnerAuthOutputDTO,
    DeliveryPartnerVerifyOtpInputDTO,
    DeliveryPartnerLoginInputDTO,
    DeliveryPartnerLogoutInput,
    DeliveryPartnerForgotPasswordInput,
    DeliveryPartnerResendOtpInput,
    DeliveryPartnerResetPasswordInputDTO
} from "../../dtos/delivery_partner/deliveryPartner.dto";
import { OtpCooldownResult } from "../../use_cases/shared/auth/ForgotPasswordUseCase";
import { IUseCase } from "../IUseCase";

export type IDeliveryPartnerRegisterUseCase = IUseCase<DeliveryPartnerRegisterInputDTO, OtpCooldownResult>;
export type IDeliveryPartnerVerifyOtpUseCase = IUseCase<DeliveryPartnerVerifyOtpInputDTO, DeliveryPartnerAuthOutputDTO>;
export type IDeliveryPartnerLoginUseCase = IUseCase<DeliveryPartnerLoginInputDTO, DeliveryPartnerAuthOutputDTO>;
export type IDeliveryPartnerLogoutUseCase = IUseCase<DeliveryPartnerLogoutInput, boolean>;
export type IDeliveryPartnerForgotPasswordUseCase = IUseCase<DeliveryPartnerForgotPasswordInput, void>;
export type IDeliveryPartnerResetPasswordUseCase = IUseCase<DeliveryPartnerResetPasswordInputDTO, void>;
export type IDeliveryPartnerResendOtpUseCase = IUseCase<DeliveryPartnerResendOtpInput, void>;
export type IDeliveryPartnerRefreshTokenUseCase = IUseCase<string, string>;


export type IGetDeliveryPartnerProfileUseCase = IUseCase<string, IDeliveryPartner>