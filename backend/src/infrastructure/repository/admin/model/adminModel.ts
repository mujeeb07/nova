import mongoose, { Schema,Types } from "mongoose";
import { AdminProps } from "../../../../domain/entities/admin/Admin";

export interface IAdminDocument extends Omit<AdminProps,"id">{
     _id: Types.ObjectId;
}

const adminSchema = new Schema<IAdminDocument>({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, required: true, default: "admin" },
    status: { type: Boolean, default: false, required: true },
    lastLoginAt: { type: Date, default: null }
}, {timestamps: true});

adminSchema.index({ role: 1});
adminSchema.index({ email: 1});

export const AdminModel = mongoose.model<IAdminDocument>('Admin', adminSchema);

