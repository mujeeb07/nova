import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Crosshair, MapPin, Search, X } from "lucide-react";
import type { VendorSetupFormData } from "../types/onboarding.types";

interface Step2LocationSetupProps {
  data: VendorSetupFormData;
  onChange: (fields: Partial<VendorSetupFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

const SUPPORTED_STATES = ["Kerala", "Karnataka", "Tamil Nadu", "Maharashtra"];

export const Step2LocationSetup: React.FC<Step2LocationSetupProps> = ({
  data,
  onChange,
  onNext,
  onBack,
}) => {
  const [searchQuery, setSearchQuery] = useState(`${data.city}, ${data.state}`);
  const [isSearching, setIsSearching] = useState(false);
  const [lng, lat] = data.coordinates;
  const hasCoordinates = !(lat === 0 && lng === 0);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      onChange({
        coordinates: [
          Number(pos.coords.longitude.toFixed(4)),
          Number(pos.coords.latitude.toFixed(4)),
        ],
      });
    });
  };

  const handleSearch = async () => {
    const q = searchQuery.trim();
    if (!q) return;
    setIsSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&countrycodes=in&q=${encodeURIComponent(q)}`
      );
      const results = await res.json();
      if (results.length) {
        const result = results[0];
        const addr = result.address ?? {};

        const city =
          addr.city || addr.town || addr.village || addr.suburb || addr.municipality;
        const district = addr.state_district || addr.county;
        const state = SUPPORTED_STATES.includes(addr.state) ? addr.state : undefined;
        const zipCode = addr.postcode;

        onChange({
          coordinates: [
            Number(parseFloat(result.lon).toFixed(4)),
            Number(parseFloat(result.lat).toFixed(4)),
          ],
          ...(city && { city }),
          ...(district && { district: district.replace(/ District$/i, "") }),
          ...(state && { state }),
          ...(zipCode && { zipCode }),
        });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Where is your store located?
          </h1>
          <p className="text-xs text-slate-500 mt-1.5 mb-6 leading-relaxed">
            Your store location will be used by customers and delivery partners for pickup and delivery routing.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Address Line 1 *
              </label>
              <input
                type="text"
                value={data.addressLine1}
                onChange={(e) => onChange({ addressLine1: e.target.value })}
                placeholder="Shop No. 42, Main Road"
                className="w-full rounded-lg border border-slate-300 bg-slate-50/60 px-3.5 py-2 text-sm focus:bg-white focus:border-[#0B5D51] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Address Line 2
              </label>
              <input
                type="text"
                value={data.addressLine2}
                onChange={(e) => onChange({ addressLine2: e.target.value })}
                placeholder="Near Central Junction"
                className="w-full rounded-lg border border-slate-300 bg-slate-50/60 px-3.5 py-2 text-sm focus:bg-white focus:border-[#0B5D51] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  City / Town *
                </label>
                <input
                  type="text"
                  value={data.city}
                  onChange={(e) => onChange({ city: e.target.value })}
                  placeholder="Maradu"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50/60 px-3 py-2 text-sm focus:bg-white focus:border-[#0B5D51] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  District *
                </label>
                <input
                  type="text"
                  value={data.district}
                  onChange={(e) => onChange({ district: e.target.value })}
                  placeholder="Ernakulam"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50/60 px-3 py-2 text-sm focus:bg-white focus:border-[#0B5D51] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  State *
                </label>
                <select
                  value={data.state}
                  onChange={(e) => onChange({ state: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50/60 px-3 py-2 text-sm focus:bg-white focus:border-[#0B5D51] focus:outline-none"
                >
                  {SUPPORTED_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  PIN Code *
                </label>
                <input
                  type="text"
                  value={data.zipCode}
                  onChange={(e) => onChange({ zipCode: e.target.value })}
                  placeholder="682304"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50/60 px-3 py-2 text-sm focus:bg-white focus:border-[#0B5D51] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 bg-[#0B5D51] hover:bg-[#094a40] text-white text-sm font-medium px-5 py-2.5 rounded-lg transition"
          >
            Save & Continue <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Select location on map
            </h2>
            <p className="text-xs text-slate-400">
              Click the crosshair to capture your exact GPS coordinates
            </p>
          </div>
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            title="Use current GPS location"
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
          >
            <Crosshair className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 flex items-center px-3 py-2 mb-3">
          <Search className="w-4 h-4 text-slate-400 mr-2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder="Search area and press Enter..."
            className="w-full text-xs focus:outline-none"
          />
          {searchQuery && (
            <button type="button" onClick={() => setSearchQuery("")}>
              <X className="w-3.5 h-3.5 text-slate-400" />
            </button>
          )}
          <button
            type="button"
            onClick={handleSearch}
            disabled={isSearching}
            className="ml-3 text-xs font-medium text-[#0B5D51] hover:underline disabled:opacity-50"
          >
            {isSearching ? "Searching..." : "Search"}
          </button>
        </div>

        <div className="relative flex-1 min-h-[340px] rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
          {hasCoordinates ? (
            <iframe
              title="Store location preview"
              src={`https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`}
              className="absolute inset-0 w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="flex flex-col items-center">
              <span className="bg-[#0B5D51] text-white text-[11px] font-medium px-2.5 py-1 rounded shadow mb-1">
                Your Store Location
              </span>
              <div className="w-24 h-24 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center">
                <MapPin className="w-7 h-7 text-[#0B5D51]" />
              </div>
            </div>
          )}

          <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur border border-slate-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#0B5D51] flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">
                  Selected Location
                </p>
                <p className="text-xs font-medium text-slate-800">
                  {[data.city, data.district, data.state, data.zipCode]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-[11px] text-slate-400">Coordinates</p>
              <p className="text-xs font-mono font-medium text-slate-700">
                {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};