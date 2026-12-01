import { createFileRoute, Link } from "@tanstack/react-router";
import React from "react";
import { GraduationCap, FlaskConical, Award, BookOpen, ArrowRight, Briefcase } from "lucide-react";
import { DashboardNav } from "../../components/DashboardNav";
import { Footer } from "../../components/Footer";
import { CIVIC_PHOTOS, handleImageError } from "../../lib/media";

export const Route = createFileRoute("/roles/university")({
  component: UniversityRolePortal,
});

function UniversityRolePortal() {
  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 flex flex-col">
      <DashboardNav portalMode="college" />

      <section className="relative bg-[#143326] text-white py-16 px-4 sm:px-8 lg:px-12 xl:px-16 overflow-hidden">
        <img
          src={CIVIC_PHOTOS.collegeLabBanner}
          alt="Engineering College Lab"
          onError={(e) => handleImageError(e, "College Lab Portal")}
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              <GraduationCap className="h-4 w-4" />
              Academic Research & Capstone Innovation Hub
            </div>
            <h1 className="font-editorial text-4xl sm:text-6xl uppercase tracking-tight leading-[1.05]">
              Solve Real Village Bottlenecks. Earn Academic Credit.
            </h1>
            <p className="text-base text-stone-200 leading-relaxed">
              CivicSolve delivers AI-matched, verified village problems from Madhya Pradesh districts straight to your engineering college labs with seed funding and field mentorship.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/dashboard/university"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] px-6 py-3 text-sm font-bold text-[#143326] transition shadow-md"
              >
                <span>Enter College Lab Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/institutions"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-5 py-3 text-sm font-bold text-white transition"
              >
                <span>Partner Labs Directory</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: BookOpen, title: "AICTE Capstone Credits", desc: "Qualify final-year B.Tech/M.Tech projects via real village fieldwork." },
              { icon: Award, title: "Prototype Seed Grants", desc: "Up to ₹2.5 Lakhs per validated challenge via DST MP & CSR." },
              { icon: Briefcase, title: "Industry Mentors", desc: "Co-design hardware solutions with enterprise R&D consultants." },
              { icon: FlaskConical, title: "Shared Testbeds", desc: "Access spectroscopy, hydrology & solar rigs across partner labs." },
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
          The 4-Stage University Solution Pipeline
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: "Phase 1", title: "Discover & Claim", desc: "Claim AI-matched village challenges aligned with your department lab." },
            { step: "Phase 2", title: "Lab Simulation & CAD", desc: "Formulate low-cost prototypes and upload CAD blueprints." },
            { step: "Phase 3", title: "Field Pilot", desc: "Deploy pilot units directly in the Gram Panchayat with Sarpanch support." },
            { step: "Phase 4", title: "Impact Audit", desc: "District engineers certify results onto the Public Impact Showcase." },
          ].map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-[#E5E1D8] bg-white p-6 shadow-sm space-y-3">
              <span className="font-mono text-xs font-bold text-[#143326] bg-[#F4A261] px-2.5 py-1 rounded-md inline-block">
                {item.step}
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

export default UniversityRolePortal;
