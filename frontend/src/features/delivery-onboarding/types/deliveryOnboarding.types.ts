export type VehicleType = "bicycle" | "scooter" | "bike" | "car" | "van";

export interface DeliveryOnboardingFormData {
    // Step 1: Vehicle Details
    vehicleType: VehicleType;
    registrationNumber: string;
    make: string;
    model: string;
    color: string;

    // Step 2: Documents & Payout
    nationalIdType: "Aadhaar Card" | "Passport" | "Voter ID";
    nationalIdUrl: string;
    drivingLicenseUrl: string;
    rcDocUrl: string;

    accountHolderName: string;
    accountNumber: string;
    confirmAccountNumber: string;
    ifscCode: string;
    bankName: string;
    branchName: string;
    upiId: string;
}