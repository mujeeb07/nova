export type VehicleType = "bicycle" | "scooter" | "bike" | "car" | "van";
export type AvailabilityStatus = "online" | "offline" | "on_task";
export type PartnerAccountStatus = "pending" | "active" | "suspended";
export type VerificationStatus = "unsubmitted" | "under_review" | "verified" | "rejected";
export type SectionVerificationState = "pending" | "verified" | "needs_update";

export interface IPartnerVehicle {
    type: VehicleType;
    registrationNumber?: string;
    make?: string;
    model?: string;
    color?: string;
    rcDocUrl?: string;
}

export interface IPartnerDocuments {
    nationalIdUrl?: string;
    nationalIdType?: string;
    drivingLicenseUrl?: string;
}

export interface IPartnerVerificationSections {
    personalInfo: SectionVerificationState;
    contactInfo: SectionVerificationState;
    vehicleInfo: SectionVerificationState;
    vehicleDocument: SectionVerificationState;
}

export interface IPartnerVerification {
    isVerified: boolean;
    submittedAt?: Date | null;
    reviewedAt?: Date | null;
    verifiedAt?: Date | null;
    reviewedBy?: string | null;
    rejectionTitle?: string | null;
    rejectionReason?: string | null;
    sections: IPartnerVerificationSections;
}

export interface IPartnerBankDetails {
    accountHolderName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    branchName?: string;
    upiId?: string;
}

export interface IGeoJSONPoint {
    type: "Point";
    coordinates: [number, number]; // [lng, lat]
    updatedAt?: Date;
}

export interface IDeliveryPartner {
    id: string;
    applicationId: string;
    firstName: string;
    lastName: string;
    dob: Date;
    email: string;
    countryCode: string;
    phone: string;
    isPhoneVerified: boolean;
    profileImage?: string;

    vehicle?: IPartnerVehicle | null;
    documents?: IPartnerDocuments | null;

    verificationStatus: VerificationStatus;
    verification: IPartnerVerification;

    currentLocation: IGeoJSONPoint;
    availabilityStatus: AvailabilityStatus;
    commissionRate: number;
    rating: number;
    totalDeliveries: number;

    bankDetails?: IPartnerBankDetails | null;
    status: PartnerAccountStatus;
    createdAt: Date;
    updatedAt: Date;
}

export interface IDeliveryPartnerCredentials {
    id: string;
    deliveryPartnerId: string;
    passwordHash: string;
    verifiedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}