export type PricingModel = "PER_KG" | "PER_ITEM";

export type WeekDay =
    | "sunday"
    | "monday"
    | "tuesday"
    | "wednesday"
    | "thursday"
    | "friday"
    | "saturday";

export interface VendorServiceItem {
    id: string;
    name: string;
    category: string;
    pricingModel: PricingModel;
    price: number;
    estCompletionValue: number;
    estCompletionUnit: "Hours" | "Days";
    tags?: string[];
}

export interface DaySchedule {
    day: WeekDay;
    label: string;
    isOpen: boolean;
    openTime: string;
    closeTime: string;
}

export interface VendorSetupFormData {
    // Step 1: Business Profile
    shopName: string;
    businessType: string;
    phone: string;
    email: string;
    description: string;
    coverImageUrl: string;
    logoUrl: string;

    // Step 2: Location Setup
    addressLine1: string;
    addressLine2: string;
    city: string;
    district: string;
    state: string;
    zipCode: string;
    coordinates: [number, number]; // [lng, lat]

    // Step 3: Services Setup
    services: VendorServiceItem[];

    // Step 4: Capacity Setup
    dailyLaundryCapacityKg: number;
    dailyItemCapacity: number;
    pauseWhenCapacityReached: boolean;

    // Step 5: Operating Hours
    schedule: DaySchedule[];
    specialClosures: string[];

    // Step 6: Payout Details
    accountHolderName: string;
    accountNumber: string;
    confirmAccountNumber: string;
    ifscCode: string;
    bankName: string;
    branchName: string;
    upiId: string;
    isBankVerified: boolean;

    // Step 7: Review & Submit
    agreedToTerms: boolean;
}