import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useState, useMemo } from "react";
import {
  GraduationCap,
  MapPin,
  Search,
  Mail,
  ArrowRight,
  FlaskConical,
  BookOpen,
} from "lucide-react";
import { INSTITUTIONS_DATA } from "../../lib/store";
import { DashboardNav } from "../../components/DashboardNav";
import { Footer } from "../../components/Footer";
import { CIVIC_PHOTOS, handleImageError } from "../../lib/media";

export const Route = createFileRoute("/institutions/")({
  head: () => ({
    meta: [
      { title: "Partner Universities & Research Labs — CivicSolve" },
      {
        name: "description",
        content:
          "Directory of accredited university departments, research labs, and faculty mentors across Madhya Pradesh adopting civic challenges.",
      },
    ],
  }),
  component: InstitutionsPage,
});

const TYPE_LABELS: Record<string, string> = {
  CENTRAL_INSTITUTE: "National Institute",
  STATE_AUTONOMOUS: "State Autonomous Institute",
  CENTRAL_NIT: "NIT / Central University",
  STATE_UNIVERSITY: "State Multidisciplinary University",
  STATE_TECHNICAL_UNIVERSITY: "State Technical University",
  STATE_AGRICULTURAL_UNIVERSITY: "Agricultural University",
};

function InstitutionsPage() {
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("ALL");

  const cities = useMemo(() => {
    const list = Array.from(new Set(INSTITUTIONS_DATA.map((i) => i.district))).filter(Boolean);
    return ["ALL", ...list.sort()];
  }, []);

  const filteredInstitutions = useMemo(() => {
    return INSTITUTIONS_DATA.filter((item) => {
      const matchesCity = selectedCity === "ALL" || item.district === selectedCity;
      const query = search.toLowerCase().trim();
      const matchesQuery =
        query === "" ||
        item.name.toLowerCase().includes(query) ||
        item.shortName.toLowerCase().includes(query) ||
        item.city.toLowerCase().includes(query) ||
        item.departments.some((d) => d.toLowerCase().includes(query)) ||
        item.capabilities.some((c) => c.toLowerCase().includes(query));
      return matchesCity && matchesQuery;
    });
  }, [search, selectedCity]);

  const totalProjects = INSTITUTIONS_DATA.reduce((sum, item) => sum + item.activeProjects, 0);
  const totalCompleted = INSTITUTIONS_DATA.reduce((sum, item) => sum + item.completedProjects, 0);

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 font-sans antialiased flex flex-col">
      <DashboardNav portalMode="college" />

      <main className="flex-1">
        {/* Editorial Forest Header */}
        <section className="relative bg-[#143326] text-white py-12 border-b border-white/10 overflow-hidden">
          <img
            src={CIVIC_PHOTOS.collegeLabBanner}
            alt="MP Partner Universities"
            onError={(e) => handleImageError(e, "MP Engineering Labs")}
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
          <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#F4A261] text-xs font-bold uppercase tracking-widest">
                  <GraduationCap className="h-4 w-4" />
                  <span>Academic Solution Network</span>
                </div>
                <h1 className="font-editorial text-4xl sm:text-5xl uppercase tracking-tight">
                  Partner Universities & Research Labs
                </h1>
                <p className="text-sm sm:text-base text-stone-200 leading-relaxed">
                  Accredited engineering departments, analytical laboratories, and faculty mentors across Madhya Pradesh solving village bottlenecks.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-stone-300 font-bold">Institutions</div>
                  <div className="font-editorial text-3xl text-white mt-1">{INSTITUTIONS_DATA.length}</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-stone-300 font-bold">Active Pilots</div>
                  <div className="font-editorial text-3xl text-[#F4A261] mt-1">{totalProjects}</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-stone-300 font-bold">Completed</div>
                  <div className="font-editorial text-3xl text-emerald-300 mt-1">{totalCompleted}</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-3 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 text-stone-900 shadow-lg">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search institute name, department, or capability (Water Quality, GIS, IoT)..."
                  className="w-full rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#1B4332]"
                />
              </div>

              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] px-3.5 py-2.5 text-sm font-bold cursor-pointer outline-none"
              >
                <option value="ALL">All Regions</option>
                {cities
                  .filter((c) => c !== "ALL")
                  .map((c) => (
                    <option key={c} value={c}>
                      {c} District
                    </option>
                  ))}
              </select>
            </div>
          </div>
        </section>

        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-10 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredInstitutions.map((inst, idx) => (
              <div
                key={inst.institutionId}
                className="rounded-2xl border border-[#E5E1D8] bg-white shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-36 bg-[#1B4332] overflow-hidden">
                    <img
                      src={idx % 2 === 0 ? CIVIC_PHOTOS.campusFieldwork : CIVIC_PHOTOS.heroFieldEngineers}
                      alt={inst.shortName}
                      onError={(e) => handleImageError(e, inst.shortName)}
                      className="w-full h-full object-cover opacity-55"
                    />
                    <div className="editorial-photo-overlay absolute inset-0" />
                    <div className="relative z-10 h-full p-5 flex items-end justify-between text-white">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-[#F4A261] text-[#143326] text-[10px] font-bold uppercase tracking-wider">
                          {TYPE_LABELS[inst.type] || inst.type}
                        </span>
                        <h3 className="font-editorial text-2xl leading-tight mt-1.5">
                          {inst.shortName}
                        </h3>
                      </div>
                      <div className="text-right">
                        <div className="font-editorial text-3xl text-[#F4A261] leading-none">
                          {inst.activeProjects}
                        </div>
                        <div className="text-[10px] uppercase tracking-wider text-stone-200">
                          Active Pilots
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between text-xs text-stone-600">
                      <span className="font-bold text-stone-900">{inst.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-stone-500">
                      <MapPin className="h-3.5 w-3.5 text-[#D97706] shrink-0" />
                      <span>{inst.city}, Madhya Pradesh</span>
                    </div>

                    <div>
                      <h4 className="text-xs text-[#1B4332] font-bold mb-1.5 flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Engaged Departments</span>
                      </h4>
                      <ul className="space-y-1">
                        {inst.departments.map((dept, dIdx) => (
                          <li key={dIdx} className="text-xs text-stone-700 flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#1B4332] shrink-0" />
                            <span>{dept}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-xs text-[#1B4332] font-bold mb-1.5 flex items-center gap-1.5">
                        <FlaskConical className="h-3.5 w-3.5" />
                        <span>Lab Capabilities</span>
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {inst.capabilities.map((cap, cIdx) => (
                          <span
                            key={cIdx}
                            className="text-[11px] bg-[#F9F8F6] text-stone-700 border border-[#E5E1D8] px-2.5 py-1 rounded-lg font-medium"
                          >
                            {cap}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-[#E5E1D8] bg-[#F9F8F6] flex items-center justify-between text-xs">
                  <a
                    href={`mailto:${inst.contactEmail}`}
                    className="inline-flex items-center gap-1.5 text-stone-600 hover:text-[#1B4332] font-mono text-[11px]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{inst.contactEmail}</span>
                  </a>
                  <Link
                    to="/dashboard/university"
                    className="inline-flex items-center gap-1 font-bold text-[#1B4332] hover:underline"
                  >
                    <span>Lab Portal</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default InstitutionsPage;
