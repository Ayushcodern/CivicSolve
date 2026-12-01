import { createFileRoute, Link } from "@tanstack/react-router";
import React from "react";
import { Users, MapPin, Camera, Mic, ArrowRight, ShieldCheck } from "lucide-react";
import { DashboardNav } from "../../components/DashboardNav";
import { Footer } from "../../components/Footer";
import { CIVIC_PHOTOS, handleImageError } from "../../lib/media";

export const Route = createFileRoute("/roles/citizen")({
  component: CitizenRolePortal,
});

function CitizenRolePortal() {
  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 flex flex-col">
      <DashboardNav />

      <section className="relative bg-[#143326] text-white py-16 px-4 sm:px-8 lg:px-12 xl:px-16 overflow-hidden">
        <img
          src={CIVIC_PHOTOS.heroRuralMP}
          alt="Rural MP Citizens"
          onError={(e) => handleImageError(e, "Citizen Portal")}
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              <Users className="h-4 w-4" />
              Gram Panchayats & Wards Portal
            </div>
            <h1 className="font-editorial text-4xl sm:text-6xl uppercase tracking-tight leading-[1.05]">
              Every Community Problem Deserves an Engineering Solution.
            </h1>
            <p className="text-base text-stone-200 leading-relaxed">
              Connect local residents, Sarpanches, and ward representatives directly to premier engineering universities like IIT Indore and SGSITS with voice & GPS reporting.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] px-6 py-3 text-sm font-bold text-[#143326] transition shadow-md"
              >
                <span>Report a Problem</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard/citizen"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-5 py-3 text-sm font-bold text-white transition"
              >
                <span>My Complaints Tracker</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: MapPin, title: "Exact GPS Coordinates", desc: "Pinpoint site locations on OpenStreetMap for college survey vans." },
              { icon: Mic, title: "Voice Input in हिन्दी", desc: "Speak in Hindi or English for instant AI problem transcription." },
              { icon: Camera, title: "AI Photo Scan", desc: "Upload site photos for automatic domain & urgency detection." },
              { icon: ShieldCheck, title: "Audited Public Ledger", desc: "Track before/after verified outcomes signed by District Officers." },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-5 space-y-2">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#F4A261] text-[#143326]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base text-white">{item.title}</h3>
                  <p className="text-xs text-stone-200 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-8 lg:px-12 xl:px-16 w-full flex-1">
        <h2 className="font-editorial text-3xl uppercase text-center text-[#1B4332] mb-10">
          How Your Complaint Becomes a Working Reality
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: "01", title: "You Report", desc: "Provide voice description, photos & GPS pin in Hindi or English." },
            { step: "02", title: "AI & State Check", desc: "AI calculates urgency and district moderators confirm authenticity." },
            { step: "03", title: "College Adoption", desc: "IITs and engineering labs claim the issue and assign student teams." },
            { step: "04", title: "Field Audit", desc: "Solution deployed on site and published to the Impact Showcase." },
          ].map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-[#E5E1D8] bg-white p-6 shadow-sm space-y-3">
              <span className="font-mono text-xs font-bold text-[#143326] bg-[#F4A261] px-2.5 py-1 rounded-md inline-block">
                STAGE {item.step}
              </span>
              <h3 className="font-editorial text-2xl text-[#1B4332]">{item.title}</h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default CitizenRolePortal;
