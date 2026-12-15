import mongoose, { Schema, Types } from "mongoose";
import { IDeliveryPartner } from "../../../../domain/entities/delivery_partner/IDeliveryPartner";

export interface IDeliveryPartnerDocument extends Omit<IDeliveryPartner, "id"> {
    _id: Types.ObjectId;
}

const deliveryPartnerSchema = new Schema<IDeliveryPartnerDocument>(
    {
        applicationId: { type: String, required: true, unique: true, index: true }, // e.g., "NV-DLV-1024"
        firstName: { type: String, required: true, trim: true },
        lastName: { type: String, required: true, trim: true },
        dob: { type: Date, required: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        countryCode: { type: String, required: true, default: "+91" },
        phone: { type: String, required: true, unique: true, trim: true },
        isPhoneVerified: { type: Boolean, default: false },
        profileImage: { type: String, default: "" },

        vehicle: {
            type: {
                type: String,
                enum: ["bicycle", "scooter", "bike", "car", "van"],
            },
            registrationNumber: { type: String, uppercase: true, trim: true },
            make: { type: String, trim: true },
            model: { type: String, trim: true },
            color: { type: String, trim: true },
            rcDocUrl: { type: String },
        },

        documents: {
            nationalIdUrl: { type: String },
            nationalIdType: { type: String, trim: true },
            drivingLicenseUrl: { type: String },
        },

        verificationStatus: {
            type: String,
            enum: ["unsubmitted", "under_review", "verified", "rejected"],
            required: true,
            default: "unsubmitted",
        },

        verification: {
            isVerified: { type: Boolean, default: false },
            submittedAt: { type: Date, default: null },
            reviewedAt: { type: Date, default: null },
            verifiedAt: { type: Date, default: null },
            reviewedBy: { type: String, default: null },
            rejectionTitle: { type: String, default: null },
            rejectionReason: { type: String, default: null },
            sections: {
                personalInfo: {
                    type: String,
                    enum: ["pending", "verified", "needs_update"],
                    default: "pending",
                },
                contactInfo: {
                    type: String,
                    enum: ["pending", "verified", "needs_update"],
                    default: "pending",
                },
                vehicleInfo: {
                    type: String,
                    enum: ["pending", "verified", "needs_update"],
                    default: "pending",
                },
                vehicleDocument: {
                    type: String,
                    enum: ["pending", "verified", "needs_update"],
                    default: "pending",
                },
            },
        },

        currentLocation: {
            type: { type: String, enum: ["Point"], default: "Point" },
            coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
            updatedAt: { type: Date },
        },

        availabilityStatus: {
            type: String,
            enum: ["online", "offline", "on_task"],
            default: "offline",
        },
        commissionRate: { type: Number, default: 2.0 },
        rating: { type: Number, default: 0, min: 0, max: 5 },
        totalDeliveries: { type: Number, default: 0, min: 0 },

        bankDetails: {
            accountHolderName: { type: String, trim: true },
            accountNumber: { type: String, trim: true },
            ifscCode: { type: String, uppercase: true, trim: true },
            bankName: { type: String, trim: true },
            branchName: { type: String, trim: true },
            upiId: { type: String, trim: true },
        },

        status: {
            type: String,
            enum: ["pending", "active", "suspended"],
            default: "pending",
        },
    },
    { timestamps: true }
);

deliveryPartnerSchema.index({ currentLocation: "2dsphere" });
deliveryPartnerSchema.index({ verificationStatus: 1, status: 1, availabilityStatus: 1 });
deliveryPartnerSchema.index({ email: 1 });

export const DeliveryPartnerModel = mongoose.model<IDeliveryPartnerDocument>(
    "DeliveryPartner",
    deliveryPartnerSchema
);