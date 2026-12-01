import { createFileRoute, Link } from "@tanstack/react-router";
import React from "react";
import { Briefcase, ArrowRight } from "lucide-react";
import { DashboardNav } from "../../components/DashboardNav";
import { Footer } from "../../components/Footer";
import { useLanguage } from "../../context/LanguageContext";
import { CIVIC_PHOTOS, handleImageError } from "../../lib/media";

export const Route = createFileRoute("/dashboard/industry")({
  head: () => ({
    meta: [
      { title: "उद्योग व सीएसआर सहयोग — CivicSolve मध्य प्रदेश" },
      { name: "description", content: "मध्य प्रदेश के जनहित समाधानों में उद्योग व सीएसआर सहभागिता।" },
    ],
  }),
  component: IndustryDashboardPage,
});

function IndustryDashboardPage() {
  const { lang } = useLanguage();

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 font-sans antialiased flex flex-col justify-between">
      <div>
        <DashboardNav />

        {/* Editorial Header */}
        <div className="bg-[#1B4332] text-white border-b border-white/10 py-12">
          <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#F4A261] text-xs font-bold uppercase tracking-widest">
              <Briefcase className="w-3.5 h-3.5" />
              <span>{lang === "hi" ? "उद्योग व सीएसआर साझेदारी" : "Industry CSR & Innovation"}</span>
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl uppercase tracking-tight max-w-3xl">
              {lang === "hi"
                ? "गाँवों के ज़मीनी प्रोजेक्ट्स में तकनीकी व आर्थिक सहयोग"
                : "Scale Verified Rural Engineering Solutions"}
            </h1>
            <p className="text-sm sm:text-base text-stone-200 max-w-2xl leading-relaxed">
              {lang === "hi"
                ? "इंजीनियरिंग कॉलेजों द्वारा तैयार किए गए सफल प्रोटोटाइप्स को उद्योगों के सीएसआर सहयोग से पूरे मध्य प्रदेश के गाँवों में पहुँचाया जाता है।"
                : "Partner with premier MP university engineering labs to manufacture, scale, and deploy audited community engineering pilots."}
            </p>
          </div>
        </div>

        <main className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-10 pb-20 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                label: lang === "hi" ? "सक्रिय सीएसआर साझेदार" : "Active CSR Partners",
                val: "12",
                sub: lang === "hi" ? "प्रमुख औद्योगिक प्रतिष्ठान" : "Registered enterprise contributors",
              },
              {
                label: lang === "hi" ? "सहयोग प्राप्त प्रोजेक्ट्स" : "Funded Prototypes",
                val: "19",
                sub: lang === "hi" ? "जल, कृषि व ऊर्जा क्षेत्र में" : "Water, solar and agro pilots",
              },
              {
                label: lang === "hi" ? "कुल लाभान्वित नागरिक" : "Verified Beneficiaries",
                val: "38,000+",
                sub: lang === "hi" ? "14 ज़िलों के गाँवों में" : "Across 14 priority districts",
              },
            ].map((m, idx) => (
              <div key={idx} className="p-6 rounded-2xl border border-[#E5E1D8] bg-white shadow-sm">
                <div className="text-xs text-stone-500 font-bold uppercase tracking-wider">{m.label}</div>
                <div className="font-editorial text-4xl text-[#1B4332] mt-1">{m.val}</div>
                <p className="text-xs text-[#D97706] font-semibold mt-1">{m.sub}</p>
              </div>
            ))}
          </div>

          <div className="space-y-5">
            <h2 className="font-editorial text-2xl uppercase text-[#1B4332]">
              {lang === "hi" ? "सहयोग हेतु तैयार प्रमुख प्रोजेक्ट्स" : "Active Co-Deployment Opportunities"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  id: 1,
                  tag: lang === "hi" ? "जल शोधन" : "Water Purification",
                  lab: "IIT Indore Lab Match",
                  title:
                    lang === "hi"
                      ? "सांवेर आर्सेनिक बायो-फ़िल्ट्रेशन यूनिट का विनिर्माण"
                      : "Modular Electro-Coagulation Filter Fabrication",
                  desc:
                    lang === "hi"
                      ? "3,500 ग्रामीणों के लिए पीने के पानी से आर्सेनिक हटाने हेतु आईआईटी इंदौर के सहयोग से तैयार फ़िल्टर।"
                      : "Low-cost community water filtration unit removing heavy arsenic from 2 high-capacity rural borewells.",
                  cost: lang === "hi" ? "अनुमानित सहयोग: ₹4.8 लाख" : "Est. Co-fund: ₹4.8L",
                  photo: CIVIC_PHOTOS.WATER,
                },
                {
                  id: 5,
                  tag: lang === "hi" ? "सौर ऊर्जा" : "Solar Cold-Chain",
                  lab: "MANIT Bhopal Lab Match",
                  title:
                    lang === "hi"
                      ? "आदिवासी स्वास्थ्य केंद्र हेतु सोलर रेफ्रिजरेशन"
                      : "Tribal PHC Solar Hybrid Cold-Chain Storage",
                  desc:
                    lang === "hi"
                      ? "बड़वानी के प्राथमिक स्वास्थ्य केंद्र में टीकों को सुरक्षित रखने हेतु 2.4 kWp सोलर हाइब्रिड बैकअप।"
                      : "Critical vaccine cold-storage retrofit with IoT temperature alarms protecting biologics during grid cuts.",
                  cost: lang === "hi" ? "अनुमानित सहयोग: ₹3.6 लाख" : "Est. Co-fund: ₹3.6L",
                  photo: CIVIC_PHOTOS.POWER,
                },
              ].map((opp) => (
                <div
                  key={opp.id}
                  className="rounded-2xl border border-[#E5E1D8] bg-white overflow-hidden shadow-sm flex flex-col"
                >
                  <div className="relative h-48 bg-stone-200">
                    <img
                      src={opp.photo}
                      alt={opp.title}
                      onError={(e) => handleImageError(e, opp.tag)}
                      className="w-full h-full object-cover"
                    />
                    <div className="editorial-photo-overlay absolute inset-0" />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded bg-[#F4A261] text-[#143326] text-xs font-bold">
                        {opp.tag}
                      </span>
                    </div>
                    <span className="absolute bottom-3 left-3 text-white text-xs font-mono font-bold">
                      {opp.lab}
                    </span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="font-editorial text-2xl text-stone-950">{opp.title}</h3>
                      <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">{opp.desc}</p>
                    </div>
                    <div className="pt-3 border-t border-[#E5E1D8] flex items-center justify-between">
                      <span className="text-xs font-bold text-[#1B4332]">{opp.cost}</span>
                      <Link
                        to="/challenges/$id"
                        params={{ id: String(opp.id) }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
                      >
                        <span>{lang === "hi" ? "विवरण देखें" : "View Dossier"}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#F4A261]" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}

export default IndustryDashboardPage;
