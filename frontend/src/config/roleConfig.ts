export type Role = "user" | "vendor" | "admin" | "delivery_partner";

export type AuthLayoutType = "centered" | "split" | "wizard";

export type RegisterFieldKey =
    | "name"
    | "firstName"
    | "lastName"
    | "dob"
    | "phone"
    | "businessName"
    | "contactPerson";

export interface RegisterFieldDef {
    key: RegisterFieldKey;
    label: string;
    type: "text" | "tel" | "email" | "date";
    placeholder?: string;
    max?: string;
}

const getEighteenYearsAgoDate = (): string => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return d.toISOString().split("T")[0];
};


export interface RoleTheme {
    primary: string;       
    primaryHover: string;
    ring: string;
    bg: string;
    bannerDark?: string; 
}

export interface RoleConfig {
    role: Role;
    apiBasePath: string;
    brandName: string;
    logoSrc?: string;          
    tagline?: string;          
    theme: RoleTheme;
    layout: AuthLayoutType;   
    registerFields: RegisterFieldDef[];
    afterLoginRedirect: string;
    afterRegisterRedirect: string;
    afterLogoutRedirect: string;
}


export const roleConfigs: Record<Role, RoleConfig> = {
    user: {
        role: "user",
        apiBasePath: "/api/v1/auth/user",
        brandName: "nova",
        tagline: "Freshness delivered, daily.",
        theme: { primary: "#007BFF", primaryHover: "#1d4ed8", ring: "#007BFF", bg: "#f8fafc" },
        layout: "centered",
        registerFields: [
            { key: "name", label: "Full Name", type: "text", placeholder: "John Doe" },
            { key: "phone", label: "Phone Number", type: "tel" },
        ],
        afterLoginRedirect: "/user/home",
        afterRegisterRedirect: "/user/verify-otp",
        afterLogoutRedirect: "/user/login"
    },

    vendor: {
        role: "vendor",
        apiBasePath: "/api/v1/auth/vendor",
        brandName: "nova vendor",
        theme: { primary: "#00685D", primaryHover: "#064e3b", ring: "#00685D", bg: "#f8fafc", bannerDark: "#022c22" },
        layout: "split",
        registerFields: [
            { key: "businessName", label: "Business Name", type: "text" },
            { key: "contactPerson", label: "Contact Person", type: "text" },
            { key: "phone", label: "Phone Number", type: "tel" },
        ],
        afterLoginRedirect: "/vendor/home",
        afterRegisterRedirect: "/vendor/verify-otp",
        afterLogoutRedirect: "/vendor/login"
    },

    admin: {
        role: "admin",
        apiBasePath: "/api/v1/auth/admin",
        brandName: "nova admin portal",
        theme: { primary: "#524be3", primaryHover: "#433bc8", ring: "#6366f1", bg: "#f3f5fc" },
        layout: "centered",
        registerFields: [],
        afterLoginRedirect: "/admin/overview",
        afterRegisterRedirect: "",
        afterLogoutRedirect: "/admin/login"
    },

    delivery_partner: {
        role: "delivery_partner",
        apiBasePath: "/api/v1/auth/delivery-partner",
        brandName: "nova delivery",
        tagline: "Deliver freshness, earn on your schedule.",
        theme: { primary: "#2563eb", primaryHover: "#1d4ed8", ring: "#3b82f6", bg: "#f8fafc" },
        layout: "split",
        registerFields: [
            { key: "firstName", label: "First Name", type: "text", placeholder: "Rahul" },
            { key: "lastName", label: "Last Name", type: "text", placeholder: "Nair" },
            { key: "dob", label: "Date of Birth (18+ required)", type: "date", max: getEighteenYearsAgoDate() },
            { key: "phone", label: "Phone Number", type: "tel", placeholder: "9876543210" },
        ],
        afterLoginRedirect: "/delivery/home",
        afterRegisterRedirect: "/delivery/verify-otp",
        afterLogoutRedirect: "/delivery/login"
    },
};