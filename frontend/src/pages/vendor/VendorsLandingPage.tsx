import React from 'react';
import { Users, Calendar, Truck, Quote, Bell, ChevronDown } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../features/auth/components/BrandLogo';
import { VENDOR_HERO, LANDING_IMG1, LANDING_IMG2, LANDING_IMG3 } from './vendorBanner';
import { useAuthStore } from '../../store/authStore';
import { LogoutButton } from '../../features/auth/components/LogoutButton';
import { ProfileAvatar } from '../../features/common_components/ProfileAvatar';

export const VendorsLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const session = useAuthStore((s) => s.session);

  const getOnboardingCta = () => {
    console.log("vendor store status:",session)
    switch (session?.verificationStatus) {
      case "under_review":
        return {
          label: "Check Verification Status",
          action: () => navigate("/vendor/onboarding"),
        };
      case "rejected":
        return {
          label: "Update & Resubmit Application",
          action: () => navigate("/vendor/onboarding"),
        };
      case "verified":
        return {
          label: "Go to Vendor Dashboard",
          action: () => navigate("/vendor/dashboard"),
        };
      default:
        return {
          label: "Start Store Setup",
          action: () => navigate("/vendor/onboarding"),
        };
    }
  }

  const cta = getOnboardingCta();

  return (
    <div className="min-h-screen bg-[#F6FAF8] text-[#181D1B] font-['Plus_Jakarta_Sans',sans-serif] antialiased overflow-x-hidden">
      {/* 1. Header Navigation */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#BDC9C5] px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BrandLogo className='mb-2' name="nova vendor" color='#00685D'/>
        </div>
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-[#3E4946]">
          <a href="#how-it-works" className="hover:text-[#00685D] transition-colors">How It Works</a>
          <a href="#benefits" className="hover:text-[#00685D] transition-colors">Benefits</a>
          <a href="#features" className="hover:text-[#00685D] transition-colors">Features</a>
          <a href="#case-studies" className="hover:text-[#00685D] transition-colors">Case Studies</a>
        </nav>

        <div className="flex items-center gap-5">
          {session ? (
            <>
              <button type="button" className="text-slate-500 hover:text-[#00685D] transition-colors">
                <Bell className="w-4 h-4" />
              </button>

              {/* Vendor Profile Dropdown with Theme-Aware LogoutButton */}
              <div className="relative group">
                <button type="button" className="flex items-center gap-2 cursor-pointer">
                  <ProfileAvatar
                    src={session.profileImage}
                    name={session.name}
                    role='vendor'
                    size='md'
                  />
                  <ChevronDown className="w-3 h-3 text-[#3E4946] transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                </button>

                <div className="absolute right-0 top-full pt-2 hidden group-hover:block group-focus-within:block z-50">
                  <div className="w-48 bg-white border border-[#BDC9C5] rounded-xl shadow-lg overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#BDC9C5]/60">
                      <p className="text-xs font-bold text-[#181D1B] truncate">
                        {session.name ?? "Vendor Account"}
                      </p>
                      <p className="text-[10px] text-[#3E4946] capitalize">
                        {session.role.replace("_", " ")}
                      </p>
                    </div>

                    <LogoutButton
                      role="vendor"
                      showLabel
                      className="w-full px-4 py-2.5 text-left cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <Link
              to="/vendor/login"
              className="bg-[#00685D] hover:bg-[#064e3b] text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              Vendor Login
            </Link>
          )}
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative min-h-[600px] flex items-center bg-white overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${VENDOR_HERO})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F6FAF8] via-[#F6FAF8]/70 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-8 py-16 w-full">
          <div className="max-w-2xl space-y-6">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#181D1B] leading-tight">
              Get More Business and Simplify Your Shop. Partner with Nova Local.
            </h1>
            <p className="text-sm sm:text-base text-[#3E4946] leading-relaxed max-w-lg">
              Reach local customers, busy professionals, and families. Let Nova handle orders and delivery while you focus on service.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={cta.action}
                className="bg-[#00685D] hover:bg-[#00554c] text-white font-semibold text-xs px-8 py-3 rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                {cta.label}
              </button>

              {session?.verificationStatus === "under_review" && (
                <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold px-3 py-1.5 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-amber-500" /> Application Under Review
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Value Props Section */}
      <section className="bg-white py-24 px-8">
        <div className="max-w-7xl mx-auto space-y-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#181D1B] text-center tracking-tight">
            The Nova Advantage for Laundry Vendors
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="bg-white border border-[#BDC9C5] shadow-[0px_4px_20px_rgba(0,0,0,0.03)] rounded-xl p-6 pb-11 space-y-3 flex flex-col justify-between">
              <div className="w-12 h-12 bg-[#F0F4F2] rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-[#00685D]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#181D1B] mb-2">Reach Local Neighbors</h3>
                <p className="text-xs text-[#3E4946] leading-relaxed">
                  Connect directly with busy residents who need reliable laundry service.
                </p>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-white border border-[#BDC9C5] shadow-[0px_4px_20px_rgba(0,0,0,0.03)] rounded-xl p-6 pb-11 space-y-3 flex flex-col justify-between">
              <div className="w-12 h-12 bg-[#F0F4F2] rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-[#00685D]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#181D1B] mb-2">Organized Order Scheduling</h3>
                <p className="text-xs text-[#3E4946] leading-relaxed">
                  No more messy papers or phone confusion. Get organized scheduled pickups through the platform.
                </p>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-white border border-[#BDC9C5] shadow-[0px_4px_20px_rgba(0,0,0,0.03)] rounded-xl p-6 pb-11 space-y-3 flex flex-col justify-between">
              <div className="w-12 h-12 bg-[#F0F4F2] rounded-lg flex items-center justify-center">
                <Truck className="w-6 h-6 text-[#00685D]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#181D1B] mb-2">Reliable Delivery Partnerships</h3>
                <p className="text-xs text-[#3E4946] leading-relaxed">
                  Focus on quality service. Let our professional delivery partners manage customer collections and drops.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Collaboration Section (Seamless Collaboration) */}
      <section className="bg-[#F6FAF8] py-24 px-8">
        <div className="max-w-7xl mx-auto space-y-16 text-center">
          <div className="max-w-3xl mx-auto space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#181D1B] tracking-tight">
              Seamless Collaboration, Maximum Growth
            </h2>
            <p className="text-sm text-[#3E4946]">
              Achieve Operational Excellence through Integrated Automation and Real-Time Tracking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {/* Block 1 */}
            <div className="bg-white border border-[#BDC9C5]/40 rounded-xl overflow-hidden shadow-xs">
              <img 
                src={`${LANDING_IMG1}`}
                alt="Easy Pickup" 
                className="w-full h-48 object-cover"
              />
              <div className="p-5 space-y-2">
                <h3 className="text-base font-semibold text-[#181D1B]">Easy Pickup</h3>
                <p className="text-xs text-[#3E4946]">Collections and delivery handled by professional partners.</p>
              </div>
            </div>

            {/* Block 2 */}
            <div className="bg-white border border-[#BDC9C5]/40 rounded-xl overflow-hidden shadow-xs">
              <img 
                src={`${LANDING_IMG2}`}
                alt="Service Your Way" 
                className="w-full h-48 object-cover"
              />
              <div className="p-5 space-y-2">
                <h3 className="text-base font-semibold text-[#181D1B]">Service Your Way</h3>
                <p className="text-xs text-[#3E4946]">Focus on providing quality in-shop laundry service.</p>
              </div>
            </div>

            {/* Block 3 */}
            <div className="bg-white border border-[#BDC9C5]/40 rounded-xl overflow-hidden shadow-xs">
              <img 
                src={`${LANDING_IMG3}`}
                alt="Tidy Packaging" 
                className="w-full h-48 object-cover"
              />
              <div className="p-5 space-y-2">
                <h3 className="text-base font-semibold text-[#181D1B]">Tidy Packaging</h3>
                <p className="text-xs text-[#3E4946]">Ensure orders are prepared for efficient delivery.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Testimonial Section */}
      <section className="bg-white border-y border-[#BDC9C5] py-24 px-8">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <Quote className="w-10 h-10 text-[#00685D] opacity-50 mx-auto" />
          <blockquote className="text-lg sm:text-xl font-semibold italic text-[#181D1B] leading-relaxed">
            "Before Nova, we relied only on our immediate street traffic. Now, our order volume has doubled, connecting us to hundreds of students and busy professionals in the neighborhood. The scheduling is clear, and the deliveries are seamless."[cite: 9]
          </blockquote>
          <div className="flex items-center justify-center gap-4 pt-2">
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80" 
              alt="Sarah Jenkins"
              className="w-12 h-12 rounded-full border-2 border-[#E5E9E7] object-cover"
            />
            <div className="text-left">
              <h4 className="text-xs font-semibold text-[#181D1B]">Sarah Jenkins</h4>
              <p className="text-[11px] text-[#3E4946]">Owner, Sparkle Cleaners</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="bg-white border-t border-[#BDC9C5] px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <BrandLogo className='mb-2' name="nova vendor" color='#00685D'/>
        <div className="flex items-center gap-6 font-bold text-[11px] text-[#3E4946]">
          <a href="#about" className="hover:underline opacity-80">About Us</a>
          <a href="#terms" className="hover:underline opacity-80">Terms of Service</a>
          <a href="#privacy" className="hover:underline opacity-80">Privacy Policy</a>
          <a href="#contact" className="hover:underline opacity-80">Contact Support</a>
        </div>
        <p className="text-[11px] text-[#3E4946]">© 2024 Nova Marketplace. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default VendorsLandingPage;