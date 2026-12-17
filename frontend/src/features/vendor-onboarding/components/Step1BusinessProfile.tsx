import React, { useState } from "react";
import { ArrowRight, Image as ImageIcon, Info, Loader2, Mail, Phone, Upload } from "lucide-react";
import type { VendorSetupFormData } from "../types/onboarding.types";
import { uploadVendorImageToS3 } from "../api/vendorOnboardingApi";

interface Step1BusinessProfileProps {
  data: VendorSetupFormData;
  onChange: (fields: Partial<VendorSetupFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export const Step1BusinessProfile: React.FC<Step1BusinessProfileProps> = ({
  data,
  onChange,
  onNext,
  onBack,
}) => {
  const [uploadingField, setUploadingField] = useState<"coverImageUrl" | "logoUrl" | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "coverImageUrl" | "logoUrl"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be smaller than 5MB.");
      return;
    }

    setUploadError(null);
    setUploadingField(field);

    try {
      const publicUrl = await uploadVendorImageToS3(file);
      onChange({ [field]: publicUrl });
    } catch (err: any) {
      setUploadError(err?.message ?? "Failed to upload image to S3.");
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
        Tell us about your store
      </h1>
      <p className="text-slate-500 text-sm mt-1 mb-6">
        Add the basic information customers will see when they discover your laundry business.
      </p>

      {uploadError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {uploadError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Card: Store Details (unchanged) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 font-semibold text-slate-800">
            <Info className="w-4 h-4 text-[#0B5D51]" />
            <span>Store Details</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Store Name *
            </label>
            <input
              type="text"
              value={data.shopName}
              onChange={(e) => onChange({ shopName: e.target.value })}
              placeholder="FreshCare Laundry"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B5D51] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Business Type
            </label>
            <select
              value={data.businessType}
              onChange={(e) => onChange({ businessType: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-[#0B5D51] focus:outline-none"
            >
              <option value="Laundry Service">Laundry Service</option>
              <option value="Dry Cleaning">Dry Cleaning</option>
              <option value="Laundromat">Laundromat</option>
              <option value="Full-Service Wash & Dry">Full-Service Wash & Dry</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Business Phone *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  value={data.phone}
                  onChange={(e) => onChange({ phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2.5 text-sm focus:border-[#0B5D51] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Business Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  value={data.email}
                  onChange={(e) => onChange({ email: e.target.value })}
                  placeholder="hello@freshcare.com"
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2.5 text-sm focus:border-[#0B5D51] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label className="font-semibold text-slate-700">
                Short Business Description
              </label>
              <span className="text-slate-400">{data.description.length}/300</span>
            </div>
            <textarea
              rows={4}
              maxLength={300}
              value={data.description}
              onChange={(e) => onChange({ description: e.target.value })}
              placeholder="Tell customers what makes your service special..."
              className="w-full rounded-lg border border-slate-300 p-3.5 text-sm focus:border-[#0B5D51] focus:outline-none"
            />
          </div>
        </div>

        {/* Right Card: S3 Brand Assets */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 font-semibold text-slate-800">
            <ImageIcon className="w-4 h-4 text-[#0B5D51]" />
            <span>Brand Assets</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Store Cover Image
            </label>
            <p className="text-xs text-slate-400 mb-2">
              Appears at the top of your vendor profile.
            </p>
            <label className="block relative h-44 rounded-lg border-2 border-dashed border-slate-300 overflow-hidden cursor-pointer hover:border-[#0B5D51] transition">
              {uploadingField === "coverImageUrl" ? (
                <div className="h-full flex flex-col items-center justify-center text-[#0B5D51] text-xs gap-1.5">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Uploading cover image...
                </div>
              ) : data.coverImageUrl ? (
                <img
                  src={data.coverImageUrl}
                  alt="Store Cover"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs">
                  <Upload className="w-6 h-6 mb-1" />
                  Click to upload cover photo
                </div>
              )}
              <input
                type="file"
                accept="image/png, image/jpeg, image/webp"
                disabled={uploadingField !== null}
                className="hidden"
                onChange={(e) => handleFileChange(e, "coverImageUrl")}
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Business Logo
            </label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                {uploadingField === "logoUrl" ? (
                  <Loader2 className="w-5 h-5 animate-spin text-[#0B5D51]" />
                ) : data.logoUrl ? (
                  <img
                    src={data.logoUrl}
                    alt="Logo"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-bold text-[#0B5D51]">LOGO</span>
                )}
              </div>
              <div>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5D51] cursor-pointer hover:underline">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingField === "logoUrl" ? "Uploading..." : "Upload new logo"}
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    disabled={uploadingField !== null}
                    className="hidden"
                    onChange={(e) => handleFileChange(e, "logoUrl")}
                  />
                </label>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  JPG, PNG, or WEBP. Max 5MB.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 bg-[#0B5D51] hover:bg-[#094a40] text-white text-sm font-medium px-6 py-2.5 rounded-lg transition"
        >
          Save & Continue <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};