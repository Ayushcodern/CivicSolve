import { createFileRoute, Link } from "@tanstack/react-router";
import React from "react";
import { Briefcase, ShieldCheck, ArrowRight, Handshake, Cpu, Users, CheckCircle2 } from "lucide-react";
import { DashboardNav } from "../../components/DashboardNav";
import { Footer } from "../../components/Footer";
import { CIVIC_PHOTOS, handleImageError } from "../../lib/media";

export const Route = createFileRoute("/roles/industry")({
  component: IndustryRolePortal,
});

function IndustryRolePortal() {
  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 flex flex-col">
      <DashboardNav />

      <section className="relative bg-[#143326] text-white py-16 px-4 sm:px-8 lg:px-12 xl:px-16 overflow-hidden">
        <img
          src={CIVIC_PHOTOS.SOLAR_MICROGRID}
          alt="Industry CSR Partnership"
          onError={(e) => handleImageError(e, "Industry Portal")}
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              <Briefcase className="h-4 w-4" />
              Corporate CSR & Technological Co-Piloting
            </div>
            <h1 className="font-editorial text-4xl sm:text-6xl uppercase tracking-tight leading-[1.05]">
              Mentor Student Innovators. Scale Proven Field Solutions.
            </h1>
            <p className="text-base text-stone-200 leading-relaxed">
              Co-pilot societal interventions with IIT Indore, SGSITS, and MANIT Bhopal to turn CSR allocations into audited village impact.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/impact"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] px-6 py-3 text-sm font-bold text-[#143326] transition shadow-md"
              >
                <span>Inspect Audited Deployments</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard/industry"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-5 py-3 text-sm font-bold text-white transition"
              >
                <span>Co-Funding Hub</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: ShieldCheck, title: "Auditable CSR Compliance", desc: "Verifiable before/after benchmarks certified by district engineers." },
              { icon: Cpu, title: "Field Tech Validation", desc: "Test membranes, telemetry, and solar hardware in real rural settings." },
              { icon: Users, title: "Talent Pipeline", desc: "Recruit top student hardware builders solving real problems." },
              { icon: Handshake, title: "Joint IP & Scaling", desc: "Co-own frugal innovation patents with MP universities." },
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
          Proven Industry–University Collaborations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { tag: "Water Technology", title: "Eureka Forbes × IIT Indore", desc: "Low-voltage electro-coagulation cartridges treating 5,000 LPH in Sanwer.", stat: "95% Arsenic Drop" },
            { tag: "Renewable Energy", title: "Vikram Solar × MANIT Bhopal", desc: "Hybrid rooftop solar PV with GSM IoT telemetry for Pati tribal PHC.", stat: "100% Zero Spoilage" },
            { tag: "Infrastructure", title: "L&T Infra × SGSITS Indore", desc: "Pre-cast reinforced dual-box culvert eliminating monsoon isolation.", stat: "45 min → 8 min" },
          ].map((c, idx) => (
            <div key={idx} className="rounded-2xl border border-[#E5E1D8] bg-white p-6 shadow-sm space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#143326] bg-[#F4A261] px-2.5 py-0.5 rounded">
                {c.tag}
              </span>
              <h3 className="font-editorial text-2xl text-[#1B4332]">{c.title}</h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{c.desc}</p>
              <div className="pt-2 text-xs font-bold text-[#1B4332] flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-[#D97706]" />
                {c.stat}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default IndustryRolePortal;
