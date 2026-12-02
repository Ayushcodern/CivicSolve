import { createFileRoute, Link } from "@tanstack/react-router";
import React from "react";
import { Landmark, MapPin, ShieldCheck, FileSpreadsheet, ArrowRight, AlertTriangle } from "lucide-react";
import { DashboardNav } from "../../components/DashboardNav";
import { Footer } from "../../components/Footer";
import { CIVIC_PHOTOS, handleImageError } from "../../lib/media";

export const Route = createFileRoute("/roles/government")({
  component: GovernmentRolePortal,
});

function GovernmentRolePortal() {
  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 flex flex-col">
      <DashboardNav />

      <section className="relative bg-[#143326] text-white py-16 px-4 sm:px-8 lg:px-12 xl:px-16 overflow-hidden">
        <img
          src={CIVIC_PHOTOS.ROAD_AFTER}
          alt="MP Governance Infrastructure"
          onError={(e) => handleImageError(e, "Government Portal")}
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              <Landmark className="h-4 w-4" />
              District Administration & State Command
            </div>
            <h1 className="font-editorial text-4xl sm:text-6xl uppercase tracking-tight leading-[1.05]">
              Data-Driven Governance. Verified District Outcomes.
            </h1>
            <p className="text-base text-stone-200 leading-relaxed">
              Equip District Magistrates and department engineers with spatial clustering, AI-ranked urgency metrics, and audit-grade impact tracking.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/dashboard/government"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] px-6 py-3 text-sm font-bold text-[#143326] transition shadow-md"
              >
                <span>Launch District Heatmap</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard/moderator"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-5 py-3 text-sm font-bold text-white transition"
              >
                <span>Open Moderation Queue</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: MapPin, title: "Spatial Heatmaps", desc: "Visualize multi-district clustering of water, road & health bottlenecks." },
              { icon: AlertTriangle, title: "ML Priority Scoring", desc: "Objective 0–100 scoring combining severity, population & hazard." },
              { icon: ShieldCheck, title: "Audit Accountability", desc: "Disburse funds only after physical engineering signoff certificates." },
              { icon: FileSpreadsheet, title: "Executive Exports", desc: "One-click CSV analytics for collectorate review meetings." },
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { tag: "Module 1", title: "District Heatmap & KPIs", desc: "Track district demand across Indore, Bhopal, Dhar, Barwani and Ujjain.", to: "/dashboard/government", cta: "Launch Analytics →" },
            { tag: "Module 2", title: "State Moderation Triage", desc: "Verify AI classifications and merge geographic duplicate reports.", to: "/dashboard/moderator", cta: "Open Review Queue →" },
            { tag: "Module 3", title: "Public Impact Ledger", desc: "Official certification registry logging before/after benchmarks.", to: "/impact", cta: "Inspect Ledger →" },
          ].map((mod, idx) => (
            <div key={idx} className="rounded-2xl border border-[#E5E1D8] bg-white p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#143326] bg-[#F4A261] px-2.5 py-1 rounded-md inline-block mb-3">
                  {mod.tag}
                </span>
                <h3 className="font-editorial text-2xl text-[#1B4332]">{mod.title}</h3>
                <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">{mod.desc}</p>
              </div>
              <Link to={mod.to as any} className="text-xs font-bold text-[#1B4332] hover:underline">
                {mod.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default GovernmentRolePortal;
