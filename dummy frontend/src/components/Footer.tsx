import React from "react";
import { Link } from "@tanstack/react-router";
import {
  PhoneCall,
  ShieldCheck,
  GraduationCap,
  MapPin,
  ArrowUpRight,
  Mic,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export const Footer: React.FC = () => {
  const { lang } = useLanguage();

  return (
    <footer className="bg-[#143326] text-stone-200 border-t border-white/10 pb-24 lg:pb-12 pt-14">
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#F4A261] text-[#143326] font-editorial font-bold text-xl shadow-md">
                C
              </div>
              <div>
                <div className="font-editorial text-2xl tracking-tight text-white uppercase leading-none">
                  CivicSolve
                </div>
                <div className="text-[11px] text-[#F4A261] font-semibold uppercase tracking-widest mt-1">
                  {lang === "hi"
                    ? "मध्य प्रदेश शासन · विज्ञान एवं प्रौद्योगिकी"
                    : "Govt. of Madhya Pradesh · Community Exchange"}
                </div>
              </div>
            </div>
            <p className="text-sm text-stone-300/90 leading-relaxed max-w-sm">
              {lang === "hi"
                ? "गाँवों व वार्डों की बुनियादी समस्याओं को AI विश्लेषण के माध्यम से सीधे प्रदेश के इंजीनियरिंग कॉलेजों और ज़िला प्रशासन से जोड़ने वाला जन-केंद्रित मंच।"
                : "Connecting rural communities across 55 districts of Madhya Pradesh directly with accredited engineering college labs and district officials for lasting solutions."}
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-emerald-200 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg">
              <MapPin className="w-3.5 h-3.5 text-[#F4A261]" />
              <span>Bhopal · Indore · Ujjain · Jabalpur · Gwalior</span>
            </div>
          </div>

          {/* Citizen Reporting Directory */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-editorial text-sm uppercase tracking-wider text-[#F4A261]">
              {lang === "hi" ? "नागरिक शिकायत पोर्टल" : "Citizen Reporting"}
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-300">
              <li>
                <Link to="/" className="hover:text-white transition inline-flex items-center gap-1.5">
                  <span>{lang === "hi" ? "होम पेज" : "Citizen Home"}</span>
                </Link>
              </li>
              <li>
                <Link to="/submit" className="hover:text-[#F4A261] font-semibold text-white transition inline-flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 text-[#F4A261]" />
                  <span>{lang === "hi" ? "नई समस्या दर्ज करें" : "Report a Problem (AI Voice)"}</span>
                </Link>
              </li>
              <li>
                <Link to="/dashboard/citizen" className="hover:text-white transition inline-flex items-center gap-1.5">
                  <span>{lang === "hi" ? "मेरी शिकायतें ट्रैक करें" : "My Complaints Tracker"}</span>
                </Link>
              </li>
              <li>
                <Link to="/challenges" className="hover:text-white transition inline-flex items-center gap-1.5">
                  <span>{lang === "hi" ? "गाँवों की समस्या सूची" : "Browse Village Issues"}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* College Lab Directories */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-editorial text-sm uppercase tracking-wider text-[#F4A261]">
              {lang === "hi" ? "कॉलेज लैब व सहयोगी" : "College Lab Directories"}
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-300">
              <li>
                <Link to="/dashboard/university" className="hover:text-white transition inline-flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-[#F4A261]" />
                  <span>{lang === "hi" ? "छात्र एवं फैकल्टी लैब पोर्टल" : "College Lab Workspace"}</span>
                </Link>
              </li>
              <li>
                <Link to="/institutions" className="hover:text-white transition inline-flex items-center gap-1.5">
                  <span>{lang === "hi" ? "सहयोगी कॉलेज निर्देशिका" : "Partner Universities Directory"}</span>
                </Link>
              </li>
              <li>
                <Link to="/impact" className="hover:text-white transition inline-flex items-center gap-1.5">
                  <span>{lang === "hi" ? "सत्यापित असर प्रदर्शनी" : "Verified Impact Showcase"}</span>
                </Link>
              </li>
              <li>
                <Link to="/dashboard/industry" className="hover:text-white transition inline-flex items-center gap-1.5">
                  <span>{lang === "hi" ? "उद्योग व सीएसआर साझेदारी" : "Industry & CSR Partners"}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Emergency Helpline Box */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-editorial text-sm uppercase tracking-wider text-[#F4A261]">
              {lang === "hi" ? "आपातकालीन सहायता" : "Emergency Support"}
            </h4>
            <a
              href="tel:181"
              className="block p-4 rounded-2xl bg-[#1B4332] border border-[#F4A261]/40 hover:border-[#F4A261] transition group space-y-2"
            >
              <div className="flex items-center justify-between">
                <PhoneCall className="w-5 h-5 text-[#F4A261]" />
                <ArrowUpRight className="w-4 h-4 text-stone-400 group-hover:text-[#F4A261] transition" />
              </div>
              <div className="font-editorial text-2xl text-white tracking-wide">
                CM Helpline 181
              </div>
              <p className="text-[11px] text-stone-300 leading-snug">
                {lang === "hi"
                  ? "24×7 टोल-फ़्री नागरिक सहायता सेवा"
                  : "24×7 Toll-free citizen grievance assistance"}
              </p>
            </a>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-400 gap-3">
          <p>
            {lang === "hi"
              ? "© 2026 CivicSolve मध्य प्रदेश · जन समस्या समाधान मंच"
              : "© 2026 CivicSolve Madhya Pradesh · Community Solution Exchange"}
          </p>
          <div className="flex items-center gap-2 text-stone-300">
            <ShieldCheck className="w-4 h-4 text-[#F4A261]" />
            <span>
              {lang === "hi"
                ? "नागरिक डेटा सुरक्षा एवं जनहित सत्यापन गारंटी"
                : "Citizen Data Privacy & District Field Audit Verified"}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
