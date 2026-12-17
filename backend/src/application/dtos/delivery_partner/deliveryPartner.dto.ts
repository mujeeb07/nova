import { 
    IPartnerBankDetails,
    IPartnerDocuments,
    IPartnerVehicle,
    IPartnerVerification,
    VerificationStatus
} from "../../../domain/entities/delivery_partner/IDeliveryPartner";

export interface DeliveryPartnerRegisterInputDTO {
    firstName: string;
    lastName: string;
    dob: string;
    email: string;
    phone: string;
    countryCode?: string;
    password: string;
}

export interface DeliveryPartnerVerifyOtpInputDTO {
    email: string;
    otp: string;
}

export interface DeliveryPartnerLoginInputDTO {
    email: string; // Can be email or phone
    password: string;
}

export interface DeliveryPartnerAuthOutputDTO {
    accessToken: string;
    refreshToken: string;
    deliveryPartner: {
        id: string;
        applicationId: string;
        firstName: string;
        lastName: string;
        name: string;
        email: string;
        phone: string;
        profileImage?: string;
        verificationStatus: VerificationStatus;
        verification: IPartnerVerification;
        vehicle?: IPartnerVehicle | null;
    };
}

export interface CompleteDeliveryPartnerOnboardingInputDTO {
    deliveryPartnerId: string;
    vehicle: IPartnerVehicle;
    documents: IPartnerDocuments;
    bankDetails: IPartnerBankDetails;
}

export interface DeliveryPartnerLogoutInput {
    accessToken?: string;
    refreshToken?: string;
}

export interface DeliveryPartnerForgotPasswordInput {
    email: string;
}

export interface DeliveryPartnerResetPasswordInputDTO { 
    email: string;
    otp: string;
    oldPassword: string;
    newPassword: string;
}

export interface DeliveryPartnerResendOtpInput {
    email: string;
}