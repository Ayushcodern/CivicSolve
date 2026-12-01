import React, { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Home,
  PlusCircle,
  Plus,
  FileText,
  MoreHorizontal,
  PhoneCall,
  LogIn,
  LogOut,
  Award,
  ShieldCheck,
  GraduationCap,
  Landmark,
  X,
  Compass,
  Wrench,
  Sparkles,
  ArrowLeftRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage, LanguageSwitch } from "../context/LanguageContext";

interface DashboardNavProps {
  transparentOnHero?: boolean;
  portalMode?: "citizen" | "college";
}

export const DashboardNav: React.FC<DashboardNavProps> = ({
  transparentOnHero = false,
  portalMode,
}) => {
  const { user, role, logout, openLoginModal } = useAuth();
  const { t, lang } = useLanguage();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  let currentPath = "";
  let currentSearch = "";
  try {
    const loc = typeof useLocation === "function" ? useLocation() : null;
    currentPath = loc?.pathname || "";
    currentSearch =
      (loc as any)?.searchStr ||
      (typeof window !== "undefined" ? window.location.search : "");
  } catch {
    currentPath = "";
    currentSearch = "";
  }

  useEffect(() => {
    if (!transparentOnHero || typeof window === "undefined") {
      setScrolled(false);
      return;
    }
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [transparentOnHero]);

  const isOnHero = transparentOnHero && !scrolled;

  const isStudentOrFaculty =
    role === "STUDENT" || role === "FACULTY" || role === "UNIVERSITY";
  const isModerator = role === "MODERATOR";
  const isAdmin = role === "ADMIN" || role === "GOVT";

  const isCollegePortalRoute =
    portalMode === "college" ||
    currentPath.startsWith("/dashboard/university") ||
    currentPath.startsWith("/college-lab") ||
    currentPath.startsWith("/institutions") ||
    currentPath.startsWith("/roles/university");

  const getRoleLabel = () => {
    if (role === "CITIZEN") return lang === "hi" ? "नागरिक / किसान" : "Citizen";
    if (role === "STUDENT") return lang === "hi" ? "छात्र लैब शोधकर्ता" : "Student Lab";
    if (role === "FACULTY") return lang === "hi" ? "फैकल्टी / लैब मेंटर" : "Faculty / Student Lab";
    if (role === "UNIVERSITY") return lang === "hi" ? "कॉलेज लैब" : "College Lab";
    if (role === "MODERATOR") return lang === "hi" ? "समीक्षा अधिकारी" : "Moderator";
    if (role === "ADMIN" || role === "GOVT") return lang === "hi" ? "ज़िला प्रशासन" : "District Admin";
    return role || "";
  };

  const getInitials = (name?: string) => {
    if (!name) return "U";
    const cleaned = name.replace(/\(.*?\)/g, "").trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    const first = parts[0];
    const last = parts[parts.length - 1];
    if (!first) return "U";
    if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
    return ((first[0] || "") + (last[0] || "")).toUpperCase() || "U";
  };

  const tabParam = new URLSearchParams(currentSearch).get("tab") || "overview";

  return (
    <>
      {/* ====================================================================
          1. TOP UTILITY STRIP (#143326)
          ==================================================================== */}
      <div className="bg-[#143326] text-white/95 border-b border-white/10 relative z-40">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 h-9 flex items-center justify-between text-[11px] sm:text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#F4A261] shrink-0" />
            <span className="font-medium tracking-wide truncate">
              {lang === "hi"
                ? "मध्य प्रदेश शासन · जन समस्या समाधान मंच"
                : "Government of Madhya Pradesh · Community Solution Exchange"}
            </span>
          </div>
          <a
            href="tel:181"
            className="inline-flex items-center gap-1.5 font-semibold text-[#F4A261] hover:text-white transition-colors shrink-0 ml-3"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>{lang === "hi" ? "CM हेल्पलाइन: 181" : "CM Helpline: 181"}</span>
          </a>
        </div>
      </div>

      {/* ====================================================================
          2. ROLE-AWARE STICKY NAVBAR
          Transparent with white text over Hero; transitions to solid white on scroll
          ==================================================================== */}
      <header
        className={`${
          transparentOnHero ? "fixed top-9 left-0 right-0" : "sticky top-0"
        } z-30 transition-all duration-300 ${
          isOnHero
            ? "bg-gradient-to-b from-black/55 via-black/30 to-transparent text-white border-b border-white/15"
            : "bg-white/95 backdrop-blur-md border-b border-[#E5E1D8] text-stone-900 shadow-sm"
        }`}
      >
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-center justify-between h-[68px] gap-3">
            {/* Brand Logo */}
            <Link
              to={isCollegePortalRoute ? "/dashboard/university" : "/"}
              className="flex items-center gap-3 group shrink-0"
            >
              <span
                className={`grid h-10 w-10 place-items-center rounded-xl font-editorial font-bold text-lg shadow-sm transition duration-200 ${
                  isOnHero
                    ? "bg-[#F4A261] text-[#143326] ring-2 ring-white/25"
                    : "bg-[#1B4332] text-white group-hover:bg-[#143326]"
                }`}
              >
                C
              </span>
              <div>
                <span
                  className={`text-lg sm:text-xl font-editorial tracking-tight block leading-none uppercase ${
                    isOnHero ? "text-white" : "text-[#1B4332]"
                  }`}
                >
                  CivicSolve
                </span>
                <span
                  className={`text-[10px] font-semibold uppercase tracking-widest hidden sm:block leading-none mt-1 ${
                    isOnHero ? "text-[#F4A261]" : "text-stone-500"
                  }`}
                >
                  {isCollegePortalRoute
                    ? lang === "hi"
                      ? "कॉलेज इंजीनियरिंग लैब पोर्टल"
                      : "College Lab Portal"
                    : lang === "hi"
                    ? "ग्रामीण नागरिक पोर्टल"
                    : "Madhya Pradesh Civic"}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5">
              {isCollegePortalRoute ? (
                /* ---- STUDENT / FACULTY VIEW LINKS ---- */
                <>
                  <Link
                    to="/dashboard/university"
                    search={{ tab: "overview" } as any}
                    className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition inline-flex items-center gap-1.5 ${
                      currentPath.startsWith("/dashboard/university") && tabParam === "overview"
                        ? "bg-[#1B4332] text-white shadow-xs"
                        : isOnHero
                        ? "text-white/90 hover:bg-white/15"
                        : "text-stone-700 hover:text-stone-950 hover:bg-[#F3F1EC]"
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>{lang === "hi" ? "लैब डैशबोर्ड" : "Lab Dashboard"}</span>
                  </Link>

                  <Link
                    to="/dashboard/university"
                    search={{ tab: "problems" } as any}
                    className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition inline-flex items-center gap-1.5 ${
                      currentPath.startsWith("/dashboard/university") && tabParam === "problems"
                        ? "bg-[#1B4332] text-white shadow-xs"
                        : isOnHero
                        ? "text-white/90 hover:bg-white/15"
                        : "text-stone-700 hover:text-stone-950 hover:bg-[#F3F1EC]"
                    }`}
                  >
                    <Compass className="w-4 h-4" />
                    <span>{lang === "hi" ? "उपलब्ध समस्याएँ" : "Available Problems"}</span>
                  </Link>

                  <Link
                    to="/dashboard/university"
                    search={{ tab: "solutions" } as any}
                    className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition inline-flex items-center gap-1.5 ${
                      currentPath.startsWith("/dashboard/university") && tabParam === "solutions"
                        ? "bg-[#1B4332] text-white shadow-xs"
                        : isOnHero
                        ? "text-white/90 hover:bg-white/15"
                        : "text-stone-700 hover:text-stone-950 hover:bg-[#F3F1EC]"
                    }`}
                  >
                    <Wrench className="w-4 h-4" />
                    <span>{lang === "hi" ? "सक्रिय समाधान" : "Active Solutions"}</span>
                  </Link>

                  <Link
                    to="/dashboard/university"
                    search={{ tab: "showcase" } as any}
                    className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition inline-flex items-center gap-1.5 ${
                      currentPath.startsWith("/dashboard/university") && tabParam === "showcase"
                        ? "bg-[#1B4332] text-white shadow-xs"
                        : isOnHero
                        ? "text-white/90 hover:bg-white/15"
                        : "text-stone-700 hover:text-stone-950 hover:bg-[#F3F1EC]"
                    }`}
                  >
                    <Award className="w-4 h-4" />
                    <span>{lang === "hi" ? "प्रभाव प्रदर्शनी" : "Impact Showcase"}</span>
                  </Link>

                  {/* Switch back to Citizen View */}
                  <Link
                    to="/"
                    className="ml-1 px-3 py-1.5 rounded-full text-xs font-bold border border-[#E5E1D8] bg-[#F9F8F6] text-[#1B4332] hover:bg-[#F4A261]/20 hover:border-[#F4A261] transition inline-flex items-center gap-1.5"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>{lang === "hi" ? "नागरिक दृश्य" : "Citizen View"}</span>
                  </Link>
                </>
              ) : (
                /* ---- CITIZEN VIEW LINKS ---- */
                <>
                  <Link
                    to="/"
                    className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition inline-flex items-center gap-1.5 ${
                      currentPath === "/"
                        ? isOnHero
                          ? "bg-white/20 text-white border border-white/25 backdrop-blur-xs"
                          : "bg-[#1B4332]/10 text-[#1B4332] font-bold"
                        : isOnHero
                        ? "text-white/90 hover:bg-white/15 hover:text-white"
                        : "text-stone-700 hover:text-stone-950 hover:bg-[#F3F1EC]"
                    }`}
                  >
                    <Home className="w-4 h-4" />
                    <span>{lang === "hi" ? "होम" : "Home"}</span>
                  </Link>

                  <Link
                    to="/submit"
                    className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition inline-flex items-center gap-1.5 ${
                      currentPath.startsWith("/submit") || currentPath.startsWith("/report")
                        ? isOnHero
                          ? "bg-white/20 text-white border border-white/25"
                          : "bg-[#1B4332]/10 text-[#1B4332] font-bold"
                        : isOnHero
                        ? "text-white/90 hover:bg-white/15 hover:text-white"
                        : "text-stone-700 hover:text-stone-950 hover:bg-[#F3F1EC]"
                    }`}
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>{lang === "hi" ? "समस्या बताएँ" : "Report a Problem"}</span>
                    <span className="w-2 h-2 rounded-full bg-[#F4A261] ring-2 ring-[#F4A261]/30 shrink-0" />
                  </Link>

                  <Link
                    to="/dashboard/citizen"
                    className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition inline-flex items-center gap-1.5 ${
                      currentPath.startsWith("/dashboard/citizen")
                        ? isOnHero
                          ? "bg-white/20 text-white border border-white/25"
                          : "bg-[#1B4332]/10 text-[#1B4332] font-bold"
                        : isOnHero
                        ? "text-white/90 hover:bg-white/15 hover:text-white"
                        : "text-stone-700 hover:text-stone-950 hover:bg-[#F3F1EC]"
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>{lang === "hi" ? "मेरी शिकायतें" : "My Complaints"}</span>
                  </Link>

                  {/* Portal Switch Pill if logged in as Student / Faculty */}
                  {isStudentOrFaculty && (
                    <Link
                      to="/dashboard/university"
                      className={`ml-1 px-3.5 py-1.5 rounded-full text-xs font-bold transition inline-flex items-center gap-1.5 shadow-2xs ${
                        isOnHero
                          ? "bg-[#F4A261] text-[#143326] hover:bg-[#f0934a]"
                          : "bg-[#1B4332] text-white hover:bg-[#143326]"
                      }`}
                    >
                      <span>🎓</span>
                      <span>{lang === "hi" ? "कॉलेज लैब पोर्टल" : "College Lab Portal"}</span>
                    </Link>
                  )}

                  {isModerator && (
                    <Link
                      to="/dashboard/moderator"
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition inline-flex items-center gap-1.5 ${
                        currentPath.startsWith("/dashboard/moderator")
                          ? "bg-[#1B4332] text-white border-[#1B4332]"
                          : isOnHero
                          ? "bg-white/15 text-white border-white/25 hover:bg-white/25"
                          : "bg-[#F3F1EC] text-stone-800 border-[#E5E1D8] hover:bg-stone-200"
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{lang === "hi" ? "समीक्षा सूची" : "Review Queue"}</span>
                    </Link>
                  )}

                  {isAdmin && (
                    <Link
                      to="/dashboard/government"
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition inline-flex items-center gap-1.5 ${
                        currentPath.startsWith("/dashboard/government")
                          ? "bg-[#1B4332] text-white border-[#1B4332]"
                          : isOnHero
                          ? "bg-white/15 text-white border-white/25 hover:bg-white/25"
                          : "bg-[#F3F1EC] text-stone-800 border-[#E5E1D8] hover:bg-stone-200"
                      }`}
                    >
                      <Landmark className="w-3.5 h-3.5" />
                      <span>{lang === "hi" ? "शासन नियंत्रण" : "Command Center"}</span>
                    </Link>
                  )}
                </>
              )}
            </nav>

            {/* Right Action Area */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <LanguageSwitch onHero={isOnHero} />

              {/* Prominent + Report Problem button (Citizen view or non-college view) */}
              {!isCollegePortalRoute && (
                <Link
                  to="/submit"
                  className={`hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all active:scale-[0.98] min-h-[42px] cursor-pointer ${
                    isOnHero
                      ? "bg-[#F4A261] hover:bg-[#f0934a] text-[#143326]"
                      : "bg-[#1B4332] hover:bg-[#143326] text-white"
                  }`}
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>{lang === "hi" ? "समस्या दर्ज करें" : "Report Problem"}</span>
                </Link>
              )}

              {/* User Profile Badge / Sign In */}
              {user ? (
                <div className="hidden md:flex items-center gap-2">
                  <div
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition ${
                      isOnHero
                        ? "bg-white/15 border-white/25 text-white backdrop-blur-md"
                        : "bg-[#F9F8F6] border-[#E5E1D8] text-stone-900"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-mono shrink-0 ${
                        isOnHero
                          ? "bg-[#F4A261] text-[#143326]"
                          : "bg-[#1B4332] text-white"
                      }`}
                    >
                      {getInitials(user.name)}
                    </div>
                    <div className="text-left pr-1">
                      <div className="text-xs font-bold leading-tight max-w-[140px] truncate">
                        {user.name}
                      </div>
                      <div
                        className={`text-[10px] font-medium leading-tight mt-0.5 ${
                          isOnHero ? "text-[#F4A261]" : "text-stone-500"
                        }`}
                      >
                        {getRoleLabel()}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      window.location.href = "/";
                    }}
                    title={t.navSignOut}
                    className={`p-2 rounded-xl border transition-colors cursor-pointer min-h-[42px] min-w-[42px] inline-flex items-center justify-center ${
                      isOnHero
                        ? "border-white/25 bg-white/10 text-white hover:bg-rose-600/80"
                        : "border-[#E5E1D8] bg-white text-stone-600 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200"
                    }`}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openLoginModal}
                  className={`hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-all active:scale-[0.98] cursor-pointer min-h-[42px] ${
                    isOnHero
                      ? "border-white/35 bg-white/15 hover:bg-white/25 text-white backdrop-blur-md"
                      : "border-[#E5E1D8] bg-white hover:bg-[#F3F1EC] text-stone-900"
                  }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>{t.navSignIn}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ====================================================================
          3. MOBILE FIXED BOTTOM TAB BAR
          ==================================================================== */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-[#E5E1D8] shadow-[0_-4px_20px_rgba(27,67,50,0.08)] px-2 py-1.5"
      >
        <div className="grid grid-cols-4 items-end max-w-md mx-auto">
          <Link
            to={isCollegePortalRoute ? "/dashboard/university" : "/"}
            className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
              currentPath === "/" || currentPath.startsWith("/dashboard/university")
                ? "text-[#1B4332] font-bold"
                : "text-stone-500 hover:text-stone-900"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full mb-1 transition-all ${
                currentPath === "/" || currentPath.startsWith("/dashboard/university")
                  ? "bg-[#F4A261] opacity-100"
                  : "bg-transparent opacity-0"
              }`}
            />
            {isCollegePortalRoute ? (
              <GraduationCap className="w-5 h-5 mb-0.5" />
            ) : (
              <Home className="w-5 h-5 mb-0.5" />
            )}
            <span className="text-[11px] leading-tight font-medium">
              {isCollegePortalRoute ? (lang === "hi" ? "लैब" : "Lab") : t.navHome}
            </span>
          </Link>

          <Link
            to="/submit"
            className="flex flex-col items-center justify-center -mt-5 group"
          >
            <div className="w-14 h-14 rounded-full bg-[#1B4332] text-white flex items-center justify-center shadow-lg shadow-[#1B4332]/30 ring-4 ring-white group-active:scale-95 transition-all">
              <Plus className="w-7 h-7 text-[#F4A261] stroke-[2.5]" />
            </div>
            <span className="text-[11px] font-bold text-[#1B4332] leading-tight mt-1">
              {t.navReportBtn}
            </span>
          </Link>

          <Link
            to={isStudentOrFaculty ? "/dashboard/university" : "/dashboard/citizen"}
            className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
              currentPath.startsWith("/dashboard/citizen")
                ? "text-[#1B4332] font-bold"
                : "text-stone-500 hover:text-stone-900"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full mb-1 transition-all ${
                currentPath.startsWith("/dashboard/citizen")
                  ? "bg-[#F4A261] opacity-100"
                  : "bg-transparent opacity-0"
              }`}
            />
            <FileText className="w-5 h-5 mb-0.5" />
            <span className="text-[11px] leading-tight font-medium">
              {isStudentOrFaculty
                ? lang === "hi"
                  ? "प्रोजेक्ट्स"
                  : "Projects"
                : t.navMyReports}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsMoreOpen(true)}
            className="flex flex-col items-center justify-center py-1 rounded-xl text-stone-500 hover:text-stone-900 cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full mb-1 bg-transparent opacity-0" />
            <MoreHorizontal className="w-5 h-5 mb-0.5" />
            <span className="text-[11px] leading-tight font-medium">{t.navMore}</span>
          </button>
        </div>
      </nav>

      {/* ====================================================================
          4. MOBILE "MORE" BOTTOM SHEET DRAWER
          ==================================================================== */}
      {isMoreOpen && (
        <div
          onClick={() => setIsMoreOpen(false)}
          className="lg:hidden fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex flex-col justify-end animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F9F8F6] rounded-t-[28px] border-t border-[#E5E1D8] p-5 pb-8 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom duration-200"
          >
            <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto -mt-1 mb-1" />

            <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8]">
              <div className="font-editorial text-lg text-[#1B4332] uppercase tracking-tight">
                {lang === "hi" ? "अन्य सुविधाएँ व पोर्टल" : "Portals & Language"}
              </div>
              <button
                type="button"
                onClick={() => setIsMoreOpen(false)}
                className="p-2 rounded-full hover:bg-stone-200 text-stone-600 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#E5E1D8] flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-stone-900">
                  {lang === "hi" ? "भाषा बदलें" : "Switch Language"}
                </div>
                <div className="text-[11px] text-stone-500">हिन्दी / English</div>
              </div>
              <LanguageSwitch />
            </div>

            <a
              href="tel:181"
              className="flex items-center justify-between p-3.5 rounded-2xl bg-[#1B4332] text-white font-semibold text-sm min-h-[48px]"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center text-[#F4A261]">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <span>{lang === "hi" ? "CM हेल्पलाइन: 181" : "CM Helpline: 181"}</span>
              </div>
              <span className="text-xs text-[#F4A261] font-bold">
                {lang === "hi" ? "कॉल करें →" : "Call →"}
              </span>
            </a>

            <div className="space-y-2">
              <Link
                to="/challenges"
                onClick={() => setIsMoreOpen(false)}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#E5E1D8] text-stone-900 font-semibold text-sm"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#1B4332]" />
                  {lang === "hi" ? "सभी दर्ज समस्याएँ" : "Community Problem Feed"}
                </span>
                <span className="text-xs text-stone-400">→</span>
              </Link>

              <Link
                to="/impact"
                onClick={() => setIsMoreOpen(false)}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#E5E1D8] text-stone-900 font-semibold text-sm"
              >
                <span className="flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-[#F4A261]" />
                  {lang === "hi" ? "सत्यापित असर बही" : "Impact Showcase & Ledger"}
                </span>
                <span className="text-xs text-stone-400">→</span>
              </Link>

              {isStudentOrFaculty && (
                <Link
                  to="/dashboard/university"
                  onClick={() => setIsMoreOpen(false)}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#E5E1D8] text-[#1B4332] font-bold text-sm"
                >
                  <span className="flex items-center gap-2.5">
                    <GraduationCap className="w-4 h-4" />
                    {lang === "hi" ? "🎓 कॉलेज लैब पोर्टल" : "🎓 College Lab Portal"}
                  </span>
                  <span className="text-xs">→</span>
                </Link>
              )}

              {isModerator && (
                <Link
                  to="/dashboard/moderator"
                  onClick={() => setIsMoreOpen(false)}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#E5E1D8] text-stone-900 font-semibold text-sm"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#1B4332]" />
                    {lang === "hi" ? "समीक्षा सूची" : "Moderator Queue"}
                  </span>
                  <span className="text-xs text-stone-400">→</span>
                </Link>
              )}

              {isAdmin && (
                <Link
                  to="/dashboard/government"
                  onClick={() => setIsMoreOpen(false)}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#E5E1D8] text-stone-900 font-semibold text-sm"
                >
                  <span className="flex items-center gap-2.5">
                    <Landmark className="w-4 h-4 text-[#1B4332]" />
                    {lang === "hi" ? "शासन नियंत्रण" : "Command Center"}
                  </span>
                  <span className="text-xs text-stone-400">→</span>
                </Link>
              )}
            </div>

            {user ? (
              <div className="pt-2 border-t border-[#E5E1D8] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#1B4332] text-white flex items-center justify-center text-xs font-bold font-mono">
                    {getInitials(user.name)}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-stone-900 leading-tight">
                      {user.name}
                    </div>
                    <div className="text-[11px] text-stone-500 font-medium leading-tight">
                      {getRoleLabel()}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreOpen(false);
                    logout();
                    window.location.href = "/";
                  }}
                  className="px-4 py-2 rounded-xl border border-[#E5E1D8] bg-white text-stone-800 text-xs font-bold hover:bg-rose-50 hover:text-rose-600 transition min-h-[42px] cursor-pointer"
                >
                  {t.navSignOut}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsMoreOpen(false);
                  openLoginModal();
                }}
                className="w-full py-3.5 px-4 rounded-2xl bg-[#1B4332] text-white font-bold text-sm hover:bg-[#143326] transition min-h-[48px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-[#F4A261]" />
                <span>{t.navSignIn}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardNav;
