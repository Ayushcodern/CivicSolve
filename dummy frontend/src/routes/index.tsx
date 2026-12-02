import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Search,
  MapPin,
  Mic,
  MicOff,
  Camera,
  ArrowRight,
  Building2,
  GraduationCap,
  Users,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage, CATEGORIES } from "../context/LanguageContext";
import { DashboardNav } from "../components/DashboardNav";
import { Footer } from "../components/Footer";
import { CivicStore, Challenge } from "../lib/store";
import {
  CIVIC_PHOTOS,
  EDITORIAL_CASE_STUDIES,
  getCategoryImage,
  getChallengeThumbnail,
  handleImageError,
} from "../lib/media";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CivicSolve मध्य प्रदेश — जन समस्या समाधान मंच" },
      {
        name: "description",
        content:
          "मध्य प्रदेश के गाँवों व कस्बों की समस्याओं को सीधे इंजीनियरिंग कॉलेज के छात्रों और ज़िला अधिकारियों तक पहुँचाएँ ताकि पक्का समाधान निकल सके।",
      },
    ],
  }),
  component: IndexPage,
});

const PARTNER_COLLEGES = [
  {
    nameHi: "आईआईटी इंदौर (IIT Indore)",
    nameEn: "IIT Indore",
    cityHi: "इंदौर",
    cityEn: "Indore",
    focusHi: "ग्रामीण जल शोधन एवं IoT सेंसर",
    focusEn: "Rural Water Purification & IoT",
    image: CIVIC_PHOTOS.campusFieldwork,
  },
  {
    nameHi: "एसजीएसआईटीएस इंदौर (SGSITS)",
    nameEn: "SGSITS Indore",
    cityHi: "इंदौर",
    cityEn: "Indore",
    focusHi: "कच्ची सड़कें, पुलिया व ढांचागत निर्माण",
    focusEn: "Road Infrastructure & Culvert Design",
    image: CIVIC_PHOTOS.ROAD_AFTER,
  },
  {
    nameHi: "मैनिट भोपाल (MANIT Bhopal)",
    nameEn: "MANIT Bhopal",
    cityHi: "भोपाल",
    cityEn: "Bhopal",
    focusHi: "सौर ऊर्जा एवं कोल्ड-चेन स्टोरेज",
    focusEn: "Solar Cold-Storage & Renewable Energy",
    image: CIVIC_PHOTOS.SOLAR_MICROGRID,
  },
  {
    nameHi: "जेएनकेवीवी जबलपुर (JNKVV)",
    nameEn: "JNKVV Jabalpur",
    cityHi: "जबलपुर / सीहोर",
    cityEn: "Jabalpur / Sehore",
    focusHi: "फ़सल सुरक्षा एवं कृषि यंत्रीकरण",
    focusEn: "Crop Disease & Smart Irrigation",
    image: CIVIC_PHOTOS.AGRICULTURE,
  },
];

function detectDomainFromText(text: string): { domain: string; urgency: number } {
  const lower = text.toLowerCase();
  if (/(water|pani|पानी|handpump|हैंडपंप|borewell|fluoride|arsenic|नल|नाली|tank)/.test(lower)) {
    return { domain: "WATER", urgency: 88 };
  }
  if (/(road|culvert|pul|pulia|सड़क|पुलिया|gaddhe|गड्ढे|bridge|mud)/.test(lower)) {
    return { domain: "ROAD_INFRASTRUCTURE", urgency: 81 };
  }
  if (/(trash|waste|garbage|sanitation|कचरा|सफ़ाई|गंदगी|drain)/.test(lower)) {
    return { domain: "SANITATION", urgency: 76 };
  }
  if (/(crop|farm|soybean|pest|kheti|खेती|फ़सल|सिंचाई|kiit)/.test(lower)) {
    return { domain: "AGRICULTURE", urgency: 84 };
  }
  if (/(health|clinic|hospital|vaccine|स्वास्थ्य|अस्पताल|दवाई|टीका|phc)/.test(lower)) {
    return { domain: "PUBLIC_HEALTH", urgency: 92 };
  }
  return { domain: "WATER", urgency: 79 };
}

function IndexPage() {
  const { lang, getStatusMeta } = useLanguage();
  const navigate = useNavigate();

  // Hero Command Bar State
  const [commandText, setCommandText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [detectedPhotoPreview, setDetectedPhotoPreview] = useState<string | null>(null);
  const [detectedPhotoName, setDetectedPhotoName] = useState<string>("");
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Secondary Village Search
  const [searchQuery, setSearchQuery] = useState("");

  // Live preview issues from CivicStore
  const [liveChallenges, setLiveChallenges] = useState<Challenge[]>([]);
  useEffect(() => {
    setLiveChallenges(CivicStore.getChallenges().slice(0, 3));
  }, []);

  // Voice Dictation for AI Command Bar
  const handleVoiceCommand = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      const sample =
        lang === "hi"
          ? "सांवेर वार्ड 4 के मुख्य हैंडपंप से पिछले एक सप्ताह से मटमैला और गंदा पानी आ रहा है"
          : "Community handpump in Sanwer Ward 4 is yielding muddy arsenic-contaminated water";
      setCommandText(sample);
      toast.info(
        lang === "hi"
          ? "ब्राउज़र माइक अनुपलब्ध — उदाहरण समस्या भर दी गई है"
          : "Voice demo phrase loaded into AI Command Bar"
      );
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = lang === "hi" ? "hi-IN" : "en-IN";
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        toast.info(lang === "hi" ? "सुन रहे हैं... समस्या बोलिए" : "Listening... describe your village issue");
      };
      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + " ";
        }
        setCommandText(transcript.trim());
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  // AI Photo Auto-Detect Handler
  const handlePhotoAutoDetect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDetectedPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      setDetectedPhotoPreview(dataUrl);
      if (!commandText.trim()) {
        const lower = file.name.toLowerCase();
        if (lower.includes("road") || lower.includes("pothole") || lower.includes("bridge")) {
          setCommandText(
            lang === "hi"
              ? "गाँव की मुख्य सड़क और पुलिया क्षतिग्रस्त होने से आवागमन बाधित है।"
              : "Village approach road and culvert damaged, blocking emergency transport."
          );
        } else if (lower.includes("farm") || lower.includes("crop")) {
          setCommandText(
            lang === "hi"
              ? "खेत में फ़सल की पत्तियों पर कीट और रोग का प्रकोप दिखाई दे रहा है।"
              : "Severe crop pest infestation observed across local village farmland."
          );
        } else {
          setCommandText(
            lang === "hi"
              ? "फ़ोटो से पहचानी गई समस्या: गाँव के सार्वजनिक जल स्रोत व ढाँचे की तत्काल मरम्मत आवश्यक है।"
              : "AI Photo Scan: Community water & local infrastructure requires urgent technical repair."
          );
        }
      }
      toast.success(
        lang === "hi"
          ? "📷 AI ने फ़ोटो का विश्लेषण कर लिया है! 'Analyze & File' दबाएँ"
          : "📷 Photo analyzed by AI! Click 'Analyze & File →' to continue"
      );
    };
    reader.readAsDataURL(file);
  };

  // Analyze & File -> prefill /submit
  const handleAnalyzeAndFile = (e: React.FormEvent) => {
    e.preventDefault();
    const text = commandText.trim();
    const { domain, urgency } = detectDomainFromText(text || detectedPhotoName);

    if (typeof window !== "undefined" && typeof sessionStorage !== "undefined") {
      try {
        sessionStorage.setItem(
          "civicsolve_ai_prefill",
          JSON.stringify({
            description: text,
            domain,
            urgency,
            photoPreview: detectedPhotoPreview || undefined,
            source: "hero_command_bar",
          })
        );
      } catch {}
    }
    navigate({ to: "/submit" });
  };

  const handleCategoryClick = (domainKey: string) => {
    if (typeof window !== "undefined" && typeof sessionStorage !== "undefined") {
      try {
        sessionStorage.setItem(
          "civicsolve_ai_prefill",
          JSON.stringify({ domain: domainKey, source: "category_card" })
        );
      } catch {}
    }
    navigate({ to: "/submit" });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      to: "/challenges",
      search: searchQuery.trim() ? ({ q: searchQuery.trim() } as any) : undefined,
    });
  };

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-[#1C1917] font-sans antialiased flex flex-col">
      {/* Transparent-to-Solid Role-Aware Navigation + Top Utility Strip */}
      <DashboardNav transparentOnHero />

      <main className="flex-1">
        {/* ====================================================================
            1. FULL-VIEWPORT 100vh EDITORIAL HERO
            ==================================================================== */}
        <section className="relative min-h-[calc(100vh-36px)] flex items-center justify-center overflow-hidden pt-20 pb-14 px-4 sm:px-8 lg:px-12">
          {/* Background High-Resolution Rural MP Photography */}
          <img
            src={CIVIC_PHOTOS.heroRuralMP}
            alt="Rural Madhya Pradesh community & engineers"
            onError={(e) => handleImageError(e, "Madhya Pradesh Rural Exchange")}
            className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
          />
          {/* Rich Forest Green Editorial Gradient Overlay */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(16, 40, 30, 0.78) 0%, rgba(27, 67, 50, 0.72) 45%, rgba(12, 29, 22, 0.92) 100%)",
            }}
          />

          <div className="relative z-10 w-full max-w-5xl mx-auto text-center space-y-7">
            {/* Editorial Kicker Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-bold uppercase tracking-widest text-[#F4A261]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {lang === "hi"
                  ? "ग्राम पंचायत से सीधे IIT / NIT इंजीनियरिंग लैब तक"
                  : "Village to Engineering Lab · AI-Powered Resolution"}
              </span>
            </div>

            {/* Bold Condensed Display Headline */}
            <div className="space-y-3">
              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl uppercase tracking-tight text-white leading-[1.03] drop-shadow-md">
                {lang === "hi"
                  ? "अपने गाँव की समस्या बताइए"
                  : "Report a Problem in Your Village"}
              </h1>
              <p className="text-base sm:text-lg text-stone-200 max-w-2xl mx-auto leading-relaxed font-normal">
                {lang === "hi"
                  ? "बोलकर या फ़ोटो अपलोड करके शिकायत दर्ज करें। हमारा AI तुरंत समस्या समझकर नज़दीकी इंजीनियरिंग कॉलेज और ज़िला प्रशासन तक पहुँचाता है।"
                  : "Speak in Hindi or English or upload a site photo. Our AI diagnoses urgency and dispatches your issue directly to Madhya Pradesh engineering college labs."}
              </p>
            </div>

            {/* ================================================================
                INTERACTIVE AI VOICE & PHOTO COMMAND BAR
                ================================================================ */}
            <form
              onSubmit={handleAnalyzeAndFile}
              className="max-w-4xl mx-auto bg-white rounded-2xl p-2 sm:p-2.5 shadow-2xl border border-white/40"
            >
              {detectedPhotoPreview && (
                <div className="flex items-center justify-between px-3 py-2 mb-2 rounded-xl bg-[#F3F1EC] border border-[#E5E1D8] text-left">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={detectedPhotoPreview}
                      alt="Uploaded preview"
                      className="w-10 h-10 rounded-lg object-cover border border-[#E5E1D8]"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#1B4332] truncate">
                        {lang === "hi" ? "AI फ़ोटो स्कैन संलग्न" : "AI Auto-Detect Photo Attached"}
                      </div>
                      <div className="text-[11px] text-stone-500 truncate">{detectedPhotoName}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDetectedPhotoPreview(null);
                      setDetectedPhotoName("");
                    }}
                    className="p-1.5 rounded-lg hover:bg-stone-200 text-stone-500 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2">
                {/* 🎙️ Speak to AI */}
                <button
                  type="button"
                  onClick={handleVoiceCommand}
                  className={`px-4 py-3 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition shrink-0 cursor-pointer min-h-[48px] ${
                    isListening
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-[#1B4332]/10 hover:bg-[#1B4332]/20 text-[#1B4332]"
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      <span>{lang === "hi" ? "सुन रहे हैं..." : "Listening..."}</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>{lang === "hi" ? "🎙️ AI से बोलें" : "🎙️ Speak to AI"}</span>
                    </>
                  )}
                </button>

                {/* Text Input */}
                <input
                  type="text"
                  value={commandText}
                  onChange={(e) => setCommandText(e.target.value)}
                  placeholder={
                    lang === "hi"
                      ? "पानी, सड़क, कचरा, खेती या स्वास्थ्य समस्या लिखें या बोलें..."
                      : "Describe handpump, road culvert, waste or crop issue..."
                  }
                  className="flex-1 px-3 py-3 text-sm sm:text-base text-stone-900 placeholder:text-stone-400 bg-transparent outline-none min-h-[48px]"
                />

                {/* 📷 AI Auto-Detect Upload */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoAutoDetect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-3 rounded-xl border border-[#E5E1D8] bg-[#F9F8F6] hover:bg-[#F3F1EC] text-stone-800 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition shrink-0 cursor-pointer min-h-[48px]"
                >
                  <Camera className="w-4 h-4 text-[#1B4332]" />
                  <span>{lang === "hi" ? "📷 AI फ़ोटो स्कैन" : "📷 AI Auto-Detect"}</span>
                </button>

                {/* Analyze & File -> */}
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] text-[#143326] font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md transition shrink-0 cursor-pointer min-h-[48px]"
                >
                  <span>{lang === "hi" ? "जाँचें और दर्ज करें →" : "Analyze & File →"}</span>
                </button>
              </div>
            </form>

            {/* Secondary Village Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-xl mx-auto flex items-center gap-2 bg-black/35 backdrop-blur-md border border-white/20 rounded-xl p-1.5"
            >
              <Search className="w-4 h-4 text-white/70 ml-2.5 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === "hi"
                    ? "अपने गाँव, वार्ड या ज़िले की मौजूदा शिकायतें खोजें..."
                    : "Search existing village, ward, or district issues..."
                }
                className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-white/65 outline-none py-1.5"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition cursor-pointer"
              >
                {lang === "hi" ? "खोजें" : "Search"}
              </button>
            </form>

            {/* Trust Stats Strip */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-stone-200 font-medium">
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#F4A261] pulse-dot" />
                {lang === "hi" ? "2 मिनट में AI विश्लेषण" : "AI processing in 2 mins"}
              </span>
              <span className="text-white/30 hidden sm:inline">•</span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#F4A261]" />
                <b className="text-white">12,450+</b>{" "}
                {lang === "hi" ? "समस्याएँ हल" : "issues resolved"}
              </span>
              <span className="text-white/30 hidden sm:inline">•</span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-[#F4A261]" />
                <b className="text-white">45</b>{" "}
                {lang === "hi" ? "इंजीनियरिंग कॉलेज जुड़े" : "Engineering Colleges connected"}
              </span>
            </div>
          </div>
        </section>

        {/* ====================================================================
            2. PHOTOGRAPHIC CATEGORY CARDS: "What is the problem about?"
            ==================================================================== */}
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-16 sm:py-20 border-b border-[#E5E1D8] bg-[#F9F8F6]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#D97706] block mb-1.5">
                {lang === "hi" ? "तुरंत शिकायत दर्ज करें" : "Select Field Category"}
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl uppercase tracking-tight text-[#1B4332]">
                {lang === "hi" ? "किस बारे में समस्या है?" : "What is the problem about?"}
              </h2>
            </div>
            <p className="text-sm text-stone-600 max-w-md">
              {lang === "hi"
                ? "किसी भी विषय की तस्वीर चुनें और बोलकर या फ़ोटो के साथ शिकायत दर्ज करें।"
                : "Tap any rural issue category below to launch the guided AI filing assistant."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const photoUrl = getCategoryImage(cat.key);
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleCategoryClick(cat.key)}
                  className="group relative h-64 rounded-2xl overflow-hidden text-left shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer border border-[#E5E1D8]"
                >
                  <img
                    src={photoUrl}
                    alt={cat.nameEn}
                    onError={(e) => handleImageError(e, cat.nameEn)}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="editorial-photo-overlay absolute inset-0" />

                  <div className="relative z-10 h-full p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-[#F4A261]">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#F4A261] text-[#143326] text-[10px] font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                        {lang === "hi" ? "चुनें →" : "Report →"}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-editorial text-2xl uppercase text-white tracking-tight leading-none">
                        {lang === "hi" ? cat.nameHi : cat.nameEn}
                      </h3>
                      <p className="text-xs text-stone-200 mt-1.5 line-clamp-2">
                        {lang === "hi" ? cat.subHi : cat.subEn}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ====================================================================
            3. "CIVICSOLVE IN ACTION" — 3-COLUMN EDITORIAL PHOTO CARDS (Plan India Style)
            ==================================================================== */}
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-16 sm:py-20 bg-white border-b border-[#E5E1D8]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#D97706] block mb-1.5">
                {lang === "hi" ? "ज़मीनी बदलाव की कहानियाँ" : "Field Impact Stories"}
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl uppercase tracking-tight text-[#1B4332]">
                {lang === "hi" ? "CivicSolve ज़मीन पर असर" : "CivicSolve in Action"}
              </h2>
            </div>
            <Link
              to="/impact"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#1B4332] hover:text-[#143326] group"
            >
              <span>{lang === "hi" ? "सभी सत्यापित केस स्टडी देखें" : "Explore Full Impact Showcase"}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EDITORIAL_CASE_STUDIES.map((story) => (
              <article
                key={story.id}
                className="group relative h-[430px] rounded-2xl overflow-hidden shadow-lg border border-[#E5E1D8]"
              >
                <img
                  src={story.afterImage || story.image}
                  alt={story.titleEn}
                  onError={(e) => handleImageError(e, story.tagEn)}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="editorial-photo-overlay absolute inset-0" />

                <div className="relative z-10 h-full p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-md bg-[#F4A261] text-[#143326] text-[11px] font-bold uppercase tracking-wider shadow-sm">
                      {lang === "hi" ? story.tagHi : story.tagEn}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-black/45 backdrop-blur-md text-white text-[11px] font-mono font-semibold border border-white/20">
                      {story.metricBadge}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-editorial text-2xl text-white leading-tight tracking-tight">
                      {lang === "hi" ? story.titleHi : story.titleEn}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-200 line-clamp-2 leading-relaxed">
                      {lang === "hi" ? story.summaryHi : story.summaryEn}
                    </p>
                    <div className="pt-2 flex items-center justify-between border-t border-white/15">
                      <span className="text-[11px] text-emerald-200 font-medium truncate pr-2">
                        {story.college}
                      </span>
                      <Link
                        to="/challenges/$id"
                        params={{ id: String(story.challengeId) }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-[#143326] hover:bg-[#F4A261] text-xs font-bold transition shrink-0"
                      >
                        <span>{lang === "hi" ? "केस स्टडी पढ़ें" : "Read Case Study"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ====================================================================
            4. LIVE URGENCY & RESOLUTION PREVIEW
            ==================================================================== */}
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-16 sm:py-20 bg-[#F9F8F6] border-b border-[#E5E1D8]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#1B4332] mb-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 pulse-dot" />
                {lang === "hi" ? "लाइव समुदाय निगरानी" : "Live District Pipeline"}
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl uppercase tracking-tight text-[#1B4332]">
                {lang === "hi"
                  ? "सक्रिय सामुदायिक समस्याएँ और समाधान"
                  : "Live Urgency & Resolution Preview"}
              </h2>
            </div>
            <Link
              to="/challenges"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs sm:text-sm font-bold hover:bg-[#143326] transition"
            >
              <span>{lang === "hi" ? "सभी समस्याएँ देखें" : "Browse All Issues"}</span>
              <ArrowRight className="w-4 h-4 text-[#F4A261]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {liveChallenges.map((item) => {
              const sm = getStatusMeta(item.status);
              const thumb = getChallengeThumbnail(item);
              return (
                <Link
                  key={item.challengeId}
                  to="/challenges/$id"
                  params={{ id: String(item.challengeId) }}
                  className="bg-white rounded-2xl border border-[#E5E1D8] overflow-hidden shadow-sm hover:shadow-lg hover:border-[#1B4332]/40 transition-all flex flex-col group"
                >
                  <div className="relative h-48 overflow-hidden bg-stone-200">
                    <img
                      src={thumb}
                      alt={item.title}
                      onError={(e) => handleImageError(e, item.district)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-[#143326]/90 text-[#F4A261] text-[11px] font-mono font-bold">
                        URGENCY: {item.priorityScore.toFixed(0)}/100
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${sm.badgeClass}`}>
                        {lang === "hi" ? sm.labelHi : sm.labelEn}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-stone-500 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-[#D97706]" />
                        <span>
                          {item.villageOrWard}, {item.district}
                        </span>
                      </div>
                      <h3 className="font-heading-sans text-lg font-bold text-stone-950 leading-snug group-hover:text-[#1B4332] transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-stone-600 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E5E1D8] flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 text-stone-600 font-medium">
                        <Users className="w-3.5 h-3.5 text-[#1B4332]" />
                        {item.reportedPopulation.toLocaleString("en-IN")}{" "}
                        {lang === "hi" ? "नागरिक" : "citizens"}
                      </span>
                      <span className="font-bold text-[#1B4332] inline-flex items-center gap-1">
                        {lang === "hi" ? "डॉसियर देखें" : "View Dossier"}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ====================================================================
            5. HOW IT WORKS + PARTNER COLLEGES STRIP
            ==================================================================== */}
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-16 sm:py-20 bg-white">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[#D97706]">
                {lang === "hi" ? "3 आसान कदम" : "How CivicSolve Works"}
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl uppercase tracking-tight text-[#1B4332]">
                {lang === "hi" ? "शिकायत से स्थायी समाधान तक" : "From Village Voice to Field Solution"}
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed">
                {lang === "hi"
                  ? "हर शिकायत की AI द्वारा तात्कालिकता जाँची जाती है और उसे मध्य प्रदेश के प्रमुख तकनीकी विश्वविद्यालयों की प्रयोगशालाओं से जोड़ा जाता है।"
                  : "Every community report is triaged with explainable AI urgency scoring and matched to Madhya Pradesh's top engineering labs for real prototype deployment."}
              </p>

              <div className="space-y-3 pt-2">
                {[
                  {
                    num: "01",
                    title: lang === "hi" ? "बोलकर या फ़ोटो से दर्ज करें" : "Report by Voice or Photo",
                    desc:
                      lang === "hi"
                        ? "हिन्दी या अंग्रेजी में बोलें, GPS पिन लगाएँ।"
                        : "Speak in Hindi/English and attach a site photo with GPS pin.",
                  },
                  {
                    num: "02",
                    title: lang === "hi" ? "AI सत्यापन व प्राथमिकता स्कोर" : "AI Diagnostics & Verification",
                    desc:
                      lang === "hi"
                        ? "सिस्टम 0–100 तात्कालिकता स्कोर और तकनीकी विवरण तैयार करता है।"
                        : "AI assigns 0–100 urgency score and extracts lab specifications.",
                  },
                  {
                    num: "03",
                    title: lang === "hi" ? "कॉलेज इंजीनियरिंग लैब समाधान" : "College Lab Field Deployment",
                    desc:
                      lang === "hi"
                        ? "IIT, NIT व राज्य कॉलेज के छात्र गाँव में जाकर समाधान लागू करते हैं।"
                        : "Student teams & faculty mentors build, test, and audit field solutions.",
                  },
                ].map((step) => (
                  <div
                    key={step.num}
                    className="flex items-start gap-4 p-4 rounded-2xl bg-[#F9F8F6] border border-[#E5E1D8]"
                  >
                    <span className="font-editorial text-2xl text-[#1B4332] bg-[#F4A261] w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                      {step.num}
                    </span>
                    <div>
                      <h3 className="font-bold text-sm text-stone-950">{step.title}</h3>
                      <p className="text-xs text-stone-600 mt-0.5">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Partner Universities Visual Grid */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-editorial text-2xl uppercase text-[#1B4332]">
                    {lang === "hi" ? "सहयोगी इंजीनियरिंग संस्थान" : "Connected Engineering College Labs"}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {lang === "hi"
                      ? "प्रदेश के 45+ तकनीकी व कृषि संस्थान सीधे जुड़े हैं"
                      : "45+ accredited laboratories collaborating across 55 districts"}
                  </p>
                </div>
                <Link
                  to="/institutions"
                  className="text-xs font-bold text-[#1B4332] hover:underline inline-flex items-center gap-1"
                >
                  <span>{lang === "hi" ? "सभी संस्थान" : "Directory"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PARTNER_COLLEGES.map((college, idx) => (
                  <div
                    key={idx}
                    className="group relative h-44 rounded-2xl overflow-hidden border border-[#E5E1D8] shadow-sm"
                  >
                    <img
                      src={college.image}
                      alt={college.nameEn}
                      onError={(e) => handleImageError(e, college.nameEn)}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="editorial-photo-overlay absolute inset-0" />
                    <div className="relative z-10 h-full p-4 flex flex-col justify-between text-white">
                      <span className="inline-flex items-center gap-1.5 self-start px-2.5 py-0.5 rounded-md bg-white/15 backdrop-blur-xs text-[10px] font-bold uppercase tracking-wider text-[#F4A261]">
                        <Building2 className="w-3 h-3" />
                        {lang === "hi" ? college.cityHi : college.cityEn}
                      </span>
                      <div>
                        <h4 className="font-editorial text-xl leading-tight">
                          {lang === "hi" ? college.nameHi : college.nameEn}
                        </h4>
                        <p className="text-xs text-stone-200 mt-1">
                          {lang === "hi" ? college.focusHi : college.focusEn}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Dual-Portal Banner */}
              <div className="p-6 rounded-2xl bg-[#1B4332] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-[#F4A261]">
                    {lang === "hi" ? "इंजीनियरिंग छात्र एवं प्रोफ़ेसर" : "Are You an Engineering Student or Faculty?"}
                  </div>
                  <div className="font-editorial text-2xl">
                    {lang === "hi"
                      ? "गाँव की वास्तविक समस्या पर कॉलेज प्रोजेक्ट बनाएं"
                      : "Enter the College Lab Portal & Solve Field Challenges"}
                  </div>
                </div>
                <Link
                  to="/dashboard/university"
                  className="px-5 py-3 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] text-[#143326] text-xs sm:text-sm font-bold shrink-0 inline-flex items-center gap-2 transition"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{lang === "hi" ? "कॉलेज लैब खोलें →" : "Open Lab Portal →"}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default IndexPage;
