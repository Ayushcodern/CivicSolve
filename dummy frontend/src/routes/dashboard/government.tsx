import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { Landmark, Download, MapPin, Layers, AlertTriangle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../lib/api";
import { apiErrorMessage } from "../../lib/data";
import { DashboardNav } from "../../components/DashboardNav";
import { useAuth } from "../../context/AuthContext";
import { Footer } from "../../components/Footer";
import "leaflet/dist/leaflet.css";

export const Route = createFileRoute("/dashboard/government")({
  component: GovernmentDashboardPage,
});

interface SummaryData {
  totalChallenges: number;
  activeProjects: number;
  deployedSolutions: number;
  districts: number;
  timestamp: string;
}

interface DistrictHeatmapItem {
  district: string;
  challengeCount: number;
  avgPriorityScore: number;
  centerLat: number;
  centerLon: number;
}

interface DomainBreakdownItem {
  domain: string;
  count: number;
  percentage: number;
}

function GovernmentDashboardPage() {
  const { user } = useAuth();
  const role = user?.role || "ADMIN";
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [districts, setDistricts] = useState<DistrictHeatmapItem[]>([]);
  const [domains, setDomains] = useState<DomainBreakdownItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictHeatmapItem | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sumRes, distRes, domRes] = await Promise.all([
        api.get("/analytics/summary"),
        api.get("/analytics/district-distribution"),
        api.get("/analytics/domain-breakdown"),
      ]);
      setSummary(sumRes.data && typeof sumRes.data === "object" ? (sumRes.data as SummaryData) : null);
      setDistricts(Array.isArray(distRes.data) ? (distRes.data as DistrictHeatmapItem[]) : []);
      setDomains(Array.isArray(domRes.data) ? (domRes.data as DomainBreakdownItem[]) : []);
      setSelectedDistrict(null);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not load analytics from the server."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAnalytics();
  }, [fetchAnalytics]);
  useEffect(() => {
    if (!mapContainerRef.current) return;
    let isSubscribed = true;

    import("leaflet")
      .then((L) => {
        if (!isSubscribed || !mapContainerRef.current) return;
        const leafletLib = (L as any).default || L;
        if (!leafletLib.map) return;

        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }

        const map = leafletLib.map(mapContainerRef.current, {
          center: [23.2599, 76.85],
          zoom: 7,
          zoomControl: true,
          scrollWheelZoom: false,
        });

        leafletLib
          .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap contributors",
            maxZoom: 18,
          })
          .addTo(map);

        districts.forEach((d) => {
          const isHighRisk = d.avgPriorityScore >= 80;
          const color = isHighRisk ? "#b91c1c" : d.avgPriorityScore >= 70 ? "#F4A261" : "#1B4332";
          const radius = Math.max(16, Math.min(36, d.challengeCount * 1.2));

          const circle = leafletLib
            .circleMarker([d.centerLat, d.centerLon], {
              radius,
              fillColor: color,
              color: "#ffffff",
              weight: 2.5,
              opacity: 1,
              fillOpacity: 0.75,
            })
            .addTo(map);

          circle.bindPopup(
            `<div style="font-size:13px;"><b>${d.district} District</b><br/>Issues: ${d.challengeCount}<br/>Avg Priority: ${d.avgPriorityScore.toFixed(1)}/100</div>`
          );
          circle.on("click", () => setSelectedDistrict(d));
        });

        mapInstanceRef.current = map;
      })
      .catch(() => {});

    return () => {
      isSubscribed = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [districts]);

  const handleExportCSV = () => {
    const headers = "District,Challenge Count,Average Priority Score,Latitude,Longitude\n";
    const rows = districts
      .map((d) => `"${d.district}",${d.challengeCount},${d.avgPriorityScore},${d.centerLat},${d.centerLon}`)
      .join("\n");
    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(headers + rows);
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", `civicsolve-district-analytics-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Executive district analytics exported to CSV!");
  };

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 font-sans antialiased pb-24 flex flex-col justify-between">
      <div>
        <DashboardNav />

        {/* Editorial Forest Header */}
        <div className="bg-[#1B4332] text-white border-b border-white/10">
          <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-9">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F4A261] mb-1">
                  <Landmark className="w-4 h-4" />
                  <span>State Executive Command Center</span>
                </div>
                <h1 className="font-editorial text-3xl sm:text-4xl uppercase tracking-tight">
                  Government Intelligence & Analytics
                </h1>
                <p className="text-sm text-stone-200 mt-1">
                  Spatial district distribution, priority triage metrics, and college project deployment tracking.
                </p>
              </div>

              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] text-[#143326] font-bold text-xs sm:text-sm shadow-md transition shrink-0 cursor-pointer self-start md:self-auto"
              >
                <Download className="w-4 h-4" />
                Export Analytics CSV
              </button>
            </div>
          </div>
        </div>

        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-8 space-y-8">
          {role === "CITIZEN" || role === "STUDENT" || role === "FACULTY" || role === "UNIVERSITY" ? (
            <div className="bg-white rounded-3xl border border-[#E5E1D8] p-10 text-center max-w-lg mx-auto shadow-sm space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#1B4332]/10 text-[#1B4332] grid place-items-center mx-auto">
                <Landmark className="w-7 h-7" />
              </div>
              <h2 className="font-editorial text-2xl uppercase text-[#1B4332]">
                District Administration Clearance Required
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                Signed in as <b>{role}</b>. Executive district heatmaps are restricted to state officials.
              </p>
              <Link
                to={
                  role === "STUDENT" || role === "FACULTY" || role === "UNIVERSITY"
                    ? "/dashboard/university"
                    : "/dashboard/citizen"
                }
                className="inline-flex items-center justify-center rounded-xl bg-[#1B4332] px-5 py-2.5 text-xs font-bold text-white"
              >
                Return to Your Portal
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3 text-red-800 text-sm">
                    <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void fetchAnalytics()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Retry</span>
                  </button>
                </div>
              )}
              {/* KPI Counters */}              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total Challenges Reported", val: summary?.totalChallenges },
                  { label: "Active College Projects", val: summary?.activeProjects },
                  { label: "Deployed Solutions", val: summary?.deployedSolutions },
                  { label: "Districts Covered", val: summary?.districts },
                ].map((kpi, idx) => (
                  <div key={idx} className="p-5 bg-white rounded-2xl border border-[#E5E1D8] shadow-sm space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
                      {kpi.label}
                    </span>
                    <div className="font-editorial text-4xl text-[#1B4332]">{loading ? "…" : (kpi.val ?? 0)}</div>
                  </div>
                ))}
              </div>

              {/* District Heatmap */}
              <div className="bg-white rounded-2xl border border-[#E5E1D8] p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E5E1D8] gap-2">
                  <div>
                    <h2 className="font-editorial text-xl uppercase text-[#1B4332] flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-[#D97706]" />
                      Madhya Pradesh District Distribution Map
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Circle size reflects problem concentration; color denotes priority urgency.
                    </p>
                  </div>
                </div>
                <div
                  ref={mapContainerRef}
                  className="w-full h-[380px] rounded-xl overflow-hidden border border-[#E5E1D8] z-0"
                />
                {!loading && !error && districts.length === 0 && (
                  <p className="text-xs text-stone-500">No district data available yet.</p>
                )}
                {selectedDistrict && (
                  <div className="p-3.5 bg-[#F9F8F6] rounded-xl border border-[#E5E1D8] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-sm text-[#1B4332]">{selectedDistrict.district} District</span>
                      <p className="text-stone-600">
                        {selectedDistrict.challengeCount} issues • Avg priority: {selectedDistrict.avgPriorityScore.toFixed(1)}/100
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Domain Breakdown */}
              <div className="bg-white rounded-2xl border border-[#E5E1D8] p-6 shadow-sm space-y-4">
                <h3 className="font-editorial text-xl uppercase text-[#1B4332] flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#D97706]" />
                  Categorical Domain Breakdown
                </h3>
                <div className="space-y-3.5">
                  {!loading && !error && domains.length === 0 && (
                    <p className="text-xs text-stone-500">No challenges reported yet, so there is no domain breakdown.</p>
                  )}
                  {domains.map((dom) => (
                    <div key={dom.domain} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-stone-900 font-bold">{dom.domain.replace(/_/g, " ")}</span>
                        <span className="font-mono text-stone-600">
                          {dom.count} reports ({dom.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#F3F1EC] rounded-full h-2.5 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#1B4332] to-[#F4A261] rounded-full"
                          style={{ width: `${dom.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default GovernmentDashboardPage;
