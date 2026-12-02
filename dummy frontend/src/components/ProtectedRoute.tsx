import React from "react";
import { Link } from "@tanstack/react-router";
import { Lock, LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { DashboardNav } from "./DashboardNav";
import { Footer } from "./Footer";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, openLoginModal } = useAuth();
  const { lang } = useLanguage();

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] flex flex-col relative overflow-hidden">
        <div className="w-72 h-72 rounded-full bg-[#F4A261]/15 blur-3xl absolute top-16 right-0 -z-10 pointer-events-none" />
        <div className="w-72 h-72 rounded-full bg-[#1B4332]/10 blur-3xl absolute bottom-20 left-0 -z-10 pointer-events-none" />

        <DashboardNav />

        <div className="flex-1 flex items-center justify-center px-4 py-16 sm:py-20 relative z-10">
          <div className="text-center max-w-md w-full space-y-6 bg-white p-8 sm:p-10 rounded-3xl border border-[#E5E1D8] shadow-lg">
            <div className="w-20 h-20 rounded-full bg-[#1B4332]/10 border border-[#1B4332]/20 flex items-center justify-center mx-auto">
              <Lock className="w-9 h-9 text-[#1B4332]" />
            </div>

            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#D97706] block mb-1.5">
                {lang === "hi" ? "नागरिक सुरक्षा द्वार" : "Verified Citizen Access"}
              </span>
              <h2 className="text-3xl font-editorial uppercase tracking-tight text-stone-950 leading-tight">
                {lang === "hi" ? "पहले लॉगिन करें" : "Login Required"}
              </h2>
              <p className="text-sm text-stone-600 mt-2.5 leading-relaxed">
                {lang === "hi"
                  ? "इस सुविधा का उपयोग करने के लिए आपको पहले अपने मोबाइल OTP या कॉलेज खाते से लॉगिन करना होगा।"
                  : "Sign in with your mobile OTP or College Lab account to report issues and track progress."}
              </p>
            </div>

            <button
              type="button"
              onClick={openLoginModal}
              className="w-full py-3.5 px-6 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-sm transition-all duration-200 shadow-md flex items-center justify-center gap-2 min-h-[52px] cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-[#F4A261]" />
              <span>{lang === "hi" ? "लॉगिन करें" : "Sign In to Continue"}</span>
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-[#1B4332] transition-colors font-semibold hover:underline underline-offset-4"
            >
              <span>←</span>
              <span>{lang === "hi" ? "होम पेज पर वापस जाएँ" : "Back to Home"}</span>
            </Link>
          </div>
        </div>

        <Footer />
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
