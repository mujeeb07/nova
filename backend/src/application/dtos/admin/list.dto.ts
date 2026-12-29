export interface ListQueryDTO { 
    page: number; 
    limit: number; 
    search?: string; 
    status?: string;
    verificationStatus?: string; 
    sort?: string; 
    order?: "asc" | "desc"
}

export interface PagedResultDTO<T> { 
    items: T[]; 
    total: number; 
    page: number; 
    totalPages: number 
}

export interface VendorRowDTO {
    id: string; 
    shopName: string; 
    ownerName: string; 
    email: string; 
    phone: string;
    city: string; 
    rating: number; 
    status: boolean; 
    verificationStatus: string;
}

export interface UserRowDTO {
    id: string; 
    name: string; 
    email: string; 
    phone: string | null; 
    isVerified: boolean; 
    status: "ACTIVE" | "BLOCKED";
}

export interface DeliveryPartnerRowDTO {
    id: string;
    applicationId: string;
    name: string;
    email: string;
    phone: string;
    vehicleType: string;
    vehicleNumber: string;
    rating: number;
    totalDeliveries: number;
    status: "pending" | "active" | "suspended";
    verificationStatus: string;
}

export interface UpdateStatusDTO {
    userId: string;
    status: boolean;
}

