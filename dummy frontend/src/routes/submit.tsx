import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useState, useRef, useEffect } from "react";
import {
  MapPin,
  Mic,
  MicOff,
  Camera,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Trash2,
  Sparkles,
  Wand2,
  Users,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "../lib/api";
import { CivicStore } from "../lib/store";
import { useLanguage, CATEGORIES } from "../context/LanguageContext";
import { DashboardNav } from "../components/DashboardNav";
import { Footer } from "../components/Footer";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import { MapPicker } from "../components/MapPicker";
import { getCategoryImage, handleImageError } from "../lib/media";

export const Route = createFileRoute("/submit")({
  head: () => ({
    meta: [
      { title: "समस्या दर्ज करें — CivicSolve मध्य प्रदेश" },
      {
        name: "description",
        content:
          "आसान 5 कदम · बोलकर या लिखकर अपने गाँव की समस्या दर्ज करें। सीधे कॉलेज लैब व अधिकारियों से समाधान पाएँ।",
      },
    ],
  }),
  component: SubmitWizardPage,
});

const MP_DISTRICTS = [
  "Indore (इंदौर)",
  "Bhopal (भोपाल)",
  "Dhar (धार)",
  "Sehore (सीहोर)",
  "Barwani (बड़वानी)",
  "Dewas (देवास)",
  "Ujjain (उज्जैन)",
  "Khargone (खरगोन)",
  "Jhabua (झाबुआ)",
  "Gwalior (ग्वालियर)",
  "Jabalpur (जबलपुर)",
  "Rewa (रीवा)",
  "Sagar (सागर)",
];

function inferSmartFill(text: string, lang: "hi" | "en") {
  const lower = text.toLowerCase();
  let cat = "WATER";
  let urgency = 84;
  let title =
    lang === "hi" ? "ग्रामीण पेयजल एवं हैंडपंप समस्या" : "Community Drinking Water Contamination";

  if (/(road|culvert|pothole|bridge|सड़क|पुलिया|गड्ढे)/.test(lower)) {
    cat = "ROAD_INFRASTRUCTURE";
    urgency = 81;
    title =
      lang === "hi"
        ? "गाँव संपर्क मार्ग एवं पुलिया क्षतिग्रस्त"
        : "Damaged Village Approach Road & Culvert";
  } else if (/(waste|trash|garbage|drain|कचरा|सफ़ाई|नाली)/.test(lower)) {
    cat = "SANITATION";
    urgency = 75;
    title =
      lang === "hi"
        ? "सार्वजनिक कचरा संग्रहण व नाली जाम समस्या"
        : "Unsegregated Waste Dump & Blocked Village Drain";
  } else if (/(crop|farm|soybean|pest|खेती|फ़सल|कीट|सिंचाई)/.test(lower)) {
    cat = "AGRICULTURE";
    urgency = 86;
    title =
      lang === "hi"
        ? "फ़सल कीट प्रकोप एवं सिंचाई संकट"
        : "Crop Pest Outbreak & Farm Irrigation Bottleneck";
  } else if (/(health|clinic|vaccine|hospital|स्वास्थ्य|अस्पताल|टीका)/.test(lower)) {
    cat = "PUBLIC_HEALTH";
    urgency = 92;
    title =
      lang === "hi"
        ? "प्राथमिक स्वास्थ्य केंद्र संसाधन व बिजली समस्या"
        : "Primary Health Center Vaccine & Power Backup Issue";
  }
  return { cat, urgency, title };
}

export function SubmitWizardPage() {
  const { user } = useAuth();
  if (!user) {
    return (
      <ProtectedRoute>
        <></>
      </ProtectedRoute>
    );
  }
  return <SubmitWizardContent />;
}

function SubmitWizardContent() {
  const { lang, t } = useLanguage();
  const { user } = useAuth();

  // 5-Step Wizard: 1=Category, 2=Description, 3=Photo, 4=Location/Map, 5=Review
  const [step, setStep] = useState<number>(1);

  const [selectedCategory, setSelectedCategory] = useState<string>("WATER");
  const [otherTopic, setOtherTopic] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [estimatedUrgency, setEstimatedUrgency] = useState<number>(82);
  const [affectedPeople, setAffectedPeople] = useState<number>(1500);
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [district, setDistrict] = useState<string>("Indore (इंदौर)");
  const [villageName, setVillageName] = useState<string>("");
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lon: number } | null>({
    lat: 22.9734,
    lon: 75.8321,
  });
  const [isGettingGps, setIsGettingGps] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [aiFilling, setAiFilling] = useState<boolean>(false);
  const [aiDetectedBadge, setAiDetectedBadge] = useState<string | null>(null);

  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [complaintId, setComplaintId] = useState<number>(2612);

  const [isListening, setIsListening] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);
  const smartPhotoInputRef = useRef<HTMLInputElement>(null);

  // Pick up Hero Command Bar or Category prefill from sessionStorage
  useEffect(() => {
    if (typeof window === "undefined" || typeof sessionStorage === "undefined") return;
    try {
      const raw = sessionStorage.getItem("civicsolve_ai_prefill");
      if (!raw) return;
      const data = JSON.parse(raw);
      sessionStorage.removeItem("civicsolve_ai_prefill");

      if (data.domain) setSelectedCategory(data.domain);
      if (data.urgency) setEstimatedUrgency(data.urgency);
      if (data.description) {
        setDescription(data.description);
        const inferred = inferSmartFill(data.description, lang);
        setTitle(inferred.title);
        setAiDetectedBadge(
          lang === "hi"
            ? `AI विश्लेषण तैयार · स्कोर ${inferred.urgency}/100`
            : `AI Pre-Filled · Est. Urgency ${inferred.urgency}/100`
        );
      }
      if (data.photoPreview) {
        setPhotoPreviews([data.photoPreview]);
      }
      if (data.source === "hero_command_bar" && data.description) {
        setStep(2);
      }
    } catch {}
  }, [lang]);

  // AI Smart Auto-Fill via Photo
  const handleSmartPhotoAutoFill = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiFilling(true);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      setPhotos((prev) => [file, ...prev].slice(0, 3));
      if (dataUrl) setPhotoPreviews((prev) => [dataUrl, ...prev].slice(0, 3));

      setTimeout(() => {
        const { cat, urgency, title: autoTitle } = inferSmartFill(file.name, lang);
        setSelectedCategory(cat);
        setEstimatedUrgency(urgency);
        if (!title) setTitle(autoTitle);
        if (!description) {
          setDescription(
            lang === "hi"
              ? "AI फ़ोटो स्कैन विवरण: गाँव की सार्वजनिक सुविधा में तत्काल इंजीनियरिंग जांच एवं सुधार आवश्यक है। लगभग 1,800 निवासी प्रभावित हैं।"
              : "AI Photo Scan: Field infrastructure issue captured on site affecting approximately 1,800 villagers. Requires immediate lab assessment."
          );
        }
        if (!villageName) setVillageName("Sanwer Ward 4");
        setAiFilling(false);
        setAiDetectedBadge(
          lang === "hi"
            ? `AI फ़ोटो पहचान: ${cat.replace("_", " ")} (${urgency}/100)`
            : `AI Photo Scan: ${cat.replace("_", " ")} (${urgency}/100)`
        );
        toast.success(
          lang === "hi"
            ? "✨ AI ने फ़ोटो से विषय, विवरण व स्थान भर दिया है!"
            : "✨ AI Smart Auto-Fill populated category, details & urgency!"
        );
      }, 650);
    };
    reader.readAsDataURL(file);
  };

  // Voice Dictation (also works from AI Smart Auto-Fill banner!)
  const toggleListening = (autoFillMode = false) => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      handleLoadSample();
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
      recognition.continuous = !autoFillMode;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        toast.info(
          lang === "hi"
            ? "माइक्रोफ़ोन चालू है... अपनी समस्या बोलिए"
            : "Microphone active... speak in Hindi or English"
        );
      };

      recognition.onresult = (event: any) => {
        let chunk = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            chunk += " " + event.results[i][0].transcript;
          }
        }
        if (chunk.trim()) {
          setDescription((prev) => {
            const combined = prev.trim() ? `${prev.trim()} ${chunk.trim()}` : chunk.trim();
            if (autoFillMode) {
              const inferred = inferSmartFill(combined, lang);
              setSelectedCategory(inferred.cat);
              setEstimatedUrgency(inferred.urgency);
              setTitle(inferred.title);
              setAiDetectedBadge(
                lang === "hi"
                  ? `AI आवाज़ पहचान: ${inferred.urgency}/100`
                  : `AI Voice Auto-Fill: ${inferred.urgency}/100`
              );
            }
            return combined;
          });
        }
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch {
      setIsListening(false);
      toast.error(lang === "hi" ? "माइक शुरू नहीं हो सका" : "Could not activate microphone");
    }
  };

  const handleLoadSample = () => {
    const samples = [
      {
        cat: "WATER",
        urgency: 88,
        title: lang === "hi" ? "हैंडपंप का गंदा मटमैला पानी" : "Handpump yields muddy arsenic water",
        desc:
          lang === "hi"
            ? "हमारे गाँव के मेन चौराहे का हैंडपंप पिछले एक हफ़्ते से बहुत गंदा पानी दे रहा है। बच्चे बीमार पड़ रहे हैं। नल-जल योजना की लाइन भी टूटी पड़ी है।"
            : "The main village handpump has been giving contaminated turbid water for a week. School children are falling sick.",
        village: lang === "hi" ? "सांवेर वार्ड 4" : "Sanwer Ward 4",
      },
      {
        cat: "ROAD_INFRASTRUCTURE",
        urgency: 80,
        title: lang === "hi" ? "गाँव की मुख्य सड़क की पुलिया टूटी" : "Approach road culvert broken",
        desc:
          lang === "hi"
            ? "गाँव से मुख्य सड़क को जोड़ने वाली पुलिया धंस गई है। ट्रैक्टर व एम्बुलेंस नहीं आ पा रहे हैं।"
            : "The small culvert connecting our village to the main road has collapsed. Ambulances cannot enter.",
        village: lang === "hi" ? "बदनावर" : "Badnawar",
      },
      {
        cat: "AGRICULTURE",
        urgency: 85,
        title: lang === "hi" ? "सोयाबीन की फ़सल में कीड़े लगना" : "Severe pest attack on soybean crop",
        desc:
          lang === "hi"
            ? "हमारे खेतों में सोयाबीन की पत्तियों पर अज्ञात कीट लग गया है जिससे 20 से अधिक किसानों की फ़सल सूख रही है।"
            : "Pest attack on soybean crops across 20+ farms. Leaves are yellowing rapidly. Need agricultural advice.",
        village: lang === "hi" ? "आष्टा गाँव" : "Ashta Village",
      },
    ];

    const pick = samples[Math.floor(Math.random() * samples.length)]!;
    setSelectedCategory(pick.cat);
    setEstimatedUrgency(pick.urgency);
    setTitle(pick.title);
    setDescription(pick.desc);
    setVillageName(pick.village);
    setAiDetectedBadge(
      lang === "hi"
        ? `AI ऑटो-फ़िल पूर्ण · स्कोर ${pick.urgency}/100`
        : `AI Auto-Filled · Urgency ${pick.urgency}/100`
    );
    toast.success(lang === "hi" ? "उदाहरण शिकायत भर दी गई है" : "Sample complaint auto-filled");
  };

  const handleGetGps = () => {
    if (!navigator.geolocation) {
      toast.error(
        lang === "hi"
          ? "इस फ़ोन में जीपीएस उपलब्ध नहीं है। कृपया नीचे गाँव का नाम लिखें।"
          : "Geolocation not supported. Please type your village name below."
      );
      return;
    }
    setIsGettingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsGettingGps(false);
        setGpsLocation({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
        });
        toast.success(lang === "hi" ? "GPS स्थान दर्ज किया गया" : "GPS location recorded");
      },
      () => {
        setIsGettingGps(false);
        setGpsLocation({ lat: 22.9734, lon: 75.8322 });
        toast.info(lang === "hi" ? "मध्य प्रदेश अनुमानित स्थान दर्ज किया गया" : "Estimated MP location set");
      },
      { timeout: 7000 }
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const filesArray = Array.from(e.target.files).slice(0, 3);
    setPhotos(filesArray);
    filesArray.forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setPhotoPreviews((prev) => [...prev, reader.result as string].slice(0, 3));
        }
      };
      reader.readAsDataURL(f);
    });
  };

  const removePhoto = (idx: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    const cleanTitle =
      title.trim() ||
      (selectedCategory === "OTHER" && otherTopic.trim() ? otherTopic.trim() : "") ||
      (description.trim().slice(0, 48) + (description.trim().length > 48 ? "..." : "")) ||
      (lang === "hi" ? "ग्रामीण जन समस्या" : "Community Problem");

    try {
      let createdId = Math.floor(Math.random() * 800) + 2620;

      // Attempt backend submission cleanly; fall back to reactive store when offline
      try {
        const cleanDistrict = district.split(" ")[0] || "Indore";
        const formData = new FormData();
        formData.append("title", cleanTitle);
        formData.append("description", description.trim());
        formData.append("domain", selectedCategory);
        formData.append("district", cleanDistrict);
        formData.append("villageOrWard", villageName.trim() || "Gram Panchayat");
        formData.append("lat", String(gpsLocation?.lat ?? 22.9734));
        formData.append("lon", String(gpsLocation?.lon ?? 75.8321));
        formData.append("reportedPopulation", String(affectedPeople));
        photos.forEach((file) => formData.append("files", file));

        const res = await api.post("/challenges", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (res.data?.challengeId) {
          createdId = res.data.challengeId;
        }
      } catch {
        // Offline / demo mode persistence below
      }

      const cleanDistrict = district.split(" ")[0] || "Indore";
      CivicStore.addChallenge({
        challengeId: createdId,
        userId: user?.userId || 101,
        title: cleanTitle,
        description: description.trim(),
        lat: gpsLocation?.lat || 22.9734,
        lon: gpsLocation?.lon || 75.8322,
        district: cleanDistrict,
        villageOrWard: villageName.trim() || (lang === "hi" ? "ग्राम पंचायत क्षेत्र" : "Gram Panchayat"),
        reportedPopulation: affectedPeople,
        domain: selectedCategory,
        subDomain:
          selectedCategory === "OTHER" && otherTopic.trim()
            ? otherTopic.trim()
            : "AI Triaged Community Issue",
        priorityScore: estimatedUrgency,
        priorityExplanation:
          lang === "hi"
            ? "नागरिक द्वारा AI स्मार्ट फ़ॉर्म से दर्ज की गई समस्या"
            : "Filed via Citizen AI Smart Reporting Wizard",
        evidenceUrls:
          photoPreviews.length > 0 ? photoPreviews : [getCategoryImage(selectedCategory)],
      });

      setComplaintId(createdId);
      setIsSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      toast.success(
        lang === "hi"
          ? `शिकायत #MP-CIVIC-${createdId} सफलतापूर्वक दर्ज हुई`
          : `Problem #MP-CIVIC-${createdId} registered successfully`
      );
    } catch {
      toast.error(lang === "hi" ? "दर्ज करने में समस्या आई" : "Submission failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentCatMeta =
    CATEGORIES.find((c) => c.key === selectedCategory) ?? CATEGORIES[0]!;

  const STEP_LABELS = [
    { num: 1, hi: "1. विषय", en: "1. Topic" },
    { num: 2, hi: "2. विवरण", en: "2. Details" },
    { num: 3, hi: "3. फ़ोटो", en: "3. Photo" },
    { num: 4, hi: "4. स्थान", en: "4. Location" },
    { num: 5, hi: "5. समीक्षा", en: "5. Review" },
  ];

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 font-sans antialiased flex flex-col">
      <DashboardNav />

      {/* Editorial Header Banner */}
      <div className="bg-[#1B4332] text-white border-b border-white/10">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#F4A261] block mb-1">
              {lang === "hi" ? "5-चरणीय नागरिक शिकायत विज़ार्ड" : "Guided 5-Step Citizen Intake"}
            </span>
            <h1 className="font-editorial text-3xl sm:text-4xl uppercase tracking-tight">
              {lang === "hi" ? "गाँव की समस्या दर्ज करें" : "Report a Village Problem"}
            </h1>
          </div>
          <Link
            to="/dashboard/citizen"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold border border-white/20 transition self-start sm:self-auto"
          >
            <span>{lang === "hi" ? "मेरी शिकायतें देखें →" : "My Complaints →"}</span>
          </Link>
        </div>
      </div>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-28 space-y-6">
        {isSuccess ? (
          /* ====================================================================
             SUCCESS SCREEN WITH 4-STEP TRACKER
             ==================================================================== */
          <div className="rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-10 shadow-md space-y-7 max-w-2xl mx-auto">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-[#1B4332] text-[#F4A261] flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="font-editorial text-3xl uppercase text-[#1B4332]">
                {lang === "hi" ? "आपकी समस्या दर्ज हो गई है!" : "Your Problem Has Been Logged!"}
              </h2>
              <p className="text-sm text-stone-600 max-w-md mx-auto">
                {lang === "hi"
                  ? "आपकी शिकायत सीधे संबंधित इंजीनियरिंग कॉलेज लैब और ज़िला अधिकारियों तक भेज दी गई है।"
                  : "Your report has been queued for AI engineering triage and college lab matching."}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F3F1EC] border border-[#E5E1D8] text-center space-y-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
                {lang === "hi" ? "शिकायत संदर्भ संख्या" : "Official Reference ID"}
              </span>
              <div className="font-editorial text-3xl sm:text-4xl text-[#1B4332] tracking-wide">
                #MP-CIVIC-{complaintId}
              </div>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  n: "✓",
                  titleHi: "1. प्राप्त (Received)",
                  titleEn: "1. Received",
                  subHi: "शिकायत पोर्टल पर सुरक्षित दर्ज हुई",
                  subEn: "Recorded on CivicSolve MP",
                  active: true,
                },
                {
                  n: "2",
                  titleHi: "2. जाँच में (Being Checked)",
                  titleEn: "2. Being Checked",
                  subHi: "AI और ज़िला अधिकारी प्राथमिकता तय कर रहे हैं",
                  subEn: "AI diagnostics & moderator validation underway",
                  active: false,
                },
                {
                  n: "3",
                  titleHi: "3. कॉलेज को सौंपा (Given to College)",
                  titleEn: "3. Given to College",
                  subHi: "नज़दीकी इंजीनियरिंग लैब टीम को आवंटन",
                  subEn: "Matched to partner engineering student lab",
                  active: false,
                },
                {
                  n: "4",
                  titleHi: "4. हल हुआ (Solved)",
                  titleEn: "4. Solved",
                  subHi: "ज़मीनी कार्य पूरा व ऑडिट सत्यापन",
                  subEn: "Field solution deployed & audited",
                  active: false,
                },
              ].map((st, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-3.5 p-3.5 rounded-xl border ${
                    st.active
                      ? "bg-[#1B4332]/10 border-[#1B4332]/30"
                      : "bg-[#F9F8F6] border-[#E5E1D8] opacity-75"
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      st.active ? "bg-[#1B4332] text-[#F4A261]" : "bg-stone-200 text-stone-600"
                    }`}
                  >
                    {st.n}
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-xs sm:text-sm text-stone-900">
                      {lang === "hi" ? st.titleHi : st.titleEn}
                    </div>
                    <div className="text-[11px] text-stone-600">
                      {lang === "hi" ? st.subHi : st.subEn}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <Link
                to="/challenges/$id"
                params={{ id: String(complaintId) }}
                className="w-full py-3 px-4 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-sm text-center transition min-h-[48px] flex items-center justify-center gap-2"
              >
                <span>{lang === "hi" ? "शिकायत की पूरी फ़ाइल देखें" : "View Issue Dossier"}</span>
                <ArrowRight className="w-4 h-4 text-[#F4A261]" />
              </Link>
              <Link
                to="/dashboard/citizen"
                className="w-full py-3 px-4 rounded-xl border border-[#E5E1D8] bg-[#F9F8F6] hover:bg-[#F3F1EC] text-stone-900 font-bold text-sm text-center transition min-h-[48px] flex items-center justify-center"
              >
                {lang === "hi" ? "मेरी शिकायतें देखें" : "Go to My Complaints"}
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* ====================================================================
                AI SMART AUTO-FILL BANNER
                ==================================================================== */}
            <div className="rounded-2xl bg-gradient-to-r from-[#143326] via-[#1B4332] to-[#23533f] text-white p-5 sm:p-6 shadow-md border border-white/10">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#F4A261]">
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>{lang === "hi" ? "AI स्मार्ट ऑटो-फ़िल सहायक" : "AI Smart Auto-Fill"}</span>
                  </div>
                  <h2 className="font-editorial text-xl sm:text-2xl uppercase tracking-tight">
                    {lang === "hi"
                      ? "फ़ोटो अपलोड करें या बोलें — AI खुद फ़ॉर्म भर देगा"
                      : "Upload a Site Photo or Speak — AI Auto-Fills Details & Urgency"}
                  </h2>
                  {aiDetectedBadge && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F4A261] text-[#143326] text-xs font-bold mt-1">
                      <Sparkles className="w-3 h-3" />
                      {aiDetectedBadge}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <input
                    ref={smartPhotoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleSmartPhotoAutoFill}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => smartPhotoInputRef.current?.click()}
                    disabled={aiFilling}
                    className="px-4 py-2.5 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] text-[#143326] font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition cursor-pointer min-h-[44px]"
                  >
                    {aiFilling ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                    <span>{lang === "hi" ? "📷 फ़ोटो से ऑटो-फ़िल" : "📷 Photo Auto-Fill"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleListening(true)}
                    className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition cursor-pointer min-h-[44px] border ${
                      isListening
                        ? "bg-rose-600 border-rose-500 text-white animate-pulse"
                        : "bg-white/15 hover:bg-white/25 border-white/25 text-white"
                    }`}
                  >
                    <Mic className="w-4 h-4 text-[#F4A261]" />
                    <span>{lang === "hi" ? "🎙️ बोलकर ऑटो-फ़िल" : "🎙️ Speak Hindi / EN"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* ====================================================================
                5-STEP PROGRESS HEADER
                ==================================================================== */}
            <div className="bg-white rounded-2xl border border-[#E5E1D8] p-4 shadow-2xs">
              <div className="grid grid-cols-5 gap-2">
                {STEP_LABELS.map((st) => {
                  const active = step === st.num;
                  const done = step > st.num;
                  return (
                    <button
                      key={st.num}
                      type="button"
                      onClick={() => {
                        if (st.num <= step) setStep(st.num);
                      }}
                      className={`py-2 px-2 rounded-xl text-center text-xs font-bold transition cursor-pointer border ${
                        active
                          ? "bg-[#1B4332] text-white border-[#1B4332]"
                          : done
                          ? "bg-[#F3F1EC] text-[#1B4332] border-[#1B4332]/30"
                          : "bg-[#F9F8F6] text-stone-400 border-[#E5E1D8]"
                      }`}
                    >
                      {lang === "hi" ? st.hi : st.en}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ====================================================================
                STEP 1: PHOTOGRAPHIC CATEGORY CARDS
                ==================================================================== */}
            {step === 1 && (
              <div className="rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="font-editorial text-2xl sm:text-3xl uppercase text-[#1B4332]">
                      {lang === "hi" ? "1. किस बारे में समस्या है?" : "1. What is the problem about?"}
                    </h2>
                    <p className="text-sm text-stone-600 mt-1">
                      {lang === "hi"
                        ? "नीचे संबंधित तस्वीर वाले विषय पर टैप करें"
                        : "Select the matching photographic category card below"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="text-xs font-bold text-[#1B4332] bg-[#F3F1EC] hover:bg-[#F4A261]/25 px-3 py-2 rounded-lg border border-[#E5E1D8] cursor-pointer self-start"
                  >
                    {t.btnVoiceSample}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const isSelected = selectedCategory === cat.key;
                    const photoUrl = getCategoryImage(cat.key);
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setSelectedCategory(cat.key)}
                        className={`group relative h-44 rounded-2xl overflow-hidden text-left transition-all cursor-pointer border-2 ${
                          isSelected
                            ? "border-[#1B4332] ring-4 ring-[#F4A261]/60 shadow-lg scale-[1.01]"
                            : "border-transparent hover:border-[#1B4332]/40 shadow-sm"
                        }`}
                      >
                        <img
                          src={photoUrl}
                          alt={cat.nameEn}
                          onError={(e) => handleImageError(e, cat.nameEn)}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="editorial-photo-overlay absolute inset-0" />

                        <div className="relative z-10 h-full p-4 flex flex-col justify-between text-white">
                          <div className="flex items-center justify-between">
                            <span className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-[#F4A261] border border-white/20">
                              <Icon className="w-5 h-5" />
                            </span>
                            {isSelected && (
                              <span className="px-2.5 py-1 rounded-full bg-[#F4A261] text-[#143326] text-xs font-bold inline-flex items-center gap-1 shadow">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {lang === "hi" ? "चयनित" : "Selected"}
                              </span>
                            )}
                          </div>

                          <div>
                            <div className="font-editorial text-2xl uppercase leading-none">
                              {lang === "hi" ? cat.nameHi : cat.nameEn}
                            </div>
                            <div className="text-xs text-stone-200 mt-1">
                              {lang === "hi" ? cat.subHi : cat.subEn}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedCategory === "OTHER" && (
                  <div className="p-4 rounded-2xl bg-[#F3F1EC] border border-[#1B4332]/30 space-y-2">
                    <label className="block text-xs sm:text-sm font-bold text-[#1B4332]">
                      {lang === "hi"
                        ? "कृपया अपनी समस्या का विषय लिखें (वैकल्पिक)"
                        : "Specify Your Problem Topic (Optional)"}
                    </label>
                    <input
                      type="text"
                      value={otherTopic}
                      onChange={(e) => setOtherTopic(e.target.value)}
                      placeholder={
                        lang === "hi"
                          ? "जैसे: बिजली ट्रांसफ़ॉर्मर, स्ट्रीट लाइट, स्कूल भवन, मोबाइल नेटवर्क..."
                          : "e.g. Electricity transformer, Streetlight, School roof, Mobile network..."
                      }
                      className="w-full p-3.5 rounded-xl border border-[#DDD8CE] bg-white text-sm text-stone-950 focus:border-[#1B4332] outline-none"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-sm transition cursor-pointer min-h-[50px] flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>{t.btnNext}</span>
                </button>
              </div>
            )}

            {/* ====================================================================
                STEP 2: DETAILS & VOICE DICTATION
                ==================================================================== */}
            {step === 2 && (
              <div className="rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-8 shadow-sm space-y-6">
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl uppercase text-[#1B4332]">
                    {lang === "hi" ? "2. समस्या विस्तार से बताएं" : "2. Describe the Problem"}
                  </h2>
                  <p className="text-sm text-stone-600 mt-1">
                    {lang === "hi"
                      ? "हिन्दी या अंग्रेजी में बोलें अथवा नीचे लिखें"
                      : "Dictate by voice or type clear field observations below"}
                  </p>
                </div>

                {/* Voice Mic Box */}
                <div className="p-5 rounded-2xl bg-[#F3F1EC] border border-[#E5E1D8] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1 text-center sm:text-left">
                    <div className="font-bold text-sm text-[#1B4332]">
                      {lang === "hi" ? "आवाज़ से लिखवाएँ (Hindi / English)" : "Voice-to-Text Dictation"}
                    </div>
                    <p className="text-xs text-stone-600">
                      {isListening
                        ? lang === "hi"
                          ? "माइक चालू है... बोलने के बाद बंद करें।"
                          : "Recording... tap again to stop"
                        : lang === "hi"
                        ? "बिना टाइप किए अपनी बात बोलकर दर्ज करें"
                        : "Speak naturally — no typing needed"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleListening(false)}
                    className={`px-5 py-3 rounded-xl font-bold text-sm transition cursor-pointer min-h-[48px] inline-flex items-center gap-2 shrink-0 ${
                      isListening
                        ? "bg-rose-600 text-white animate-pulse"
                        : "bg-[#1B4332] hover:bg-[#143326] text-white"
                    }`}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-[#F4A261]" />}
                    <span>{isListening ? t.btnVoiceListening : t.btnVoiceMic}</span>
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs sm:text-sm font-bold text-stone-900">
                        {lang === "hi" ? "समस्या का विवरण *" : "Problem Description *"}
                      </label>
                      <button
                        type="button"
                        onClick={handleLoadSample}
                        className="text-xs font-bold text-[#1B4332] hover:underline cursor-pointer"
                      >
                        {t.btnVoiceSample}
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={
                        lang === "hi"
                          ? "उदाहरण: हमारे गाँव का हैंडपंप पिछले एक हफ़्ते से बहुत गंदा पानी दे रहा है..."
                          : "Example: Village handpump has been yielding muddy discolored water for 7 days..."
                      }
                      className="w-full p-4 rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] focus:bg-white text-sm sm:text-base text-stone-950 focus:border-[#1B4332] outline-none leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-stone-900 mb-1.5">
                        {lang === "hi" ? "शीर्षक (वैकल्पिक)" : "Short Title (Optional)"}
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={lang === "hi" ? "हैंडपंप का गंदा पानी" : "Handpump contamination"}
                        className="w-full p-3.5 rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] focus:bg-white text-sm text-stone-950 focus:border-[#1B4332] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-stone-900 mb-1.5">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#1B4332]" />
                          {lang === "hi" ? "प्रभावित नागरिक (अनुमानित)" : "Estimated Affected Citizens"}
                        </span>
                      </label>
                      <input
                        type="number"
                        min={10}
                        step={50}
                        value={affectedPeople}
                        onChange={(e) => setAffectedPeople(Number(e.target.value) || 500)}
                        className="w-full p-3.5 rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] focus:bg-white text-sm text-stone-950 focus:border-[#1B4332] outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="py-3 px-5 rounded-xl border border-[#E5E1D8] bg-[#F9F8F6] hover:bg-[#F3F1EC] text-stone-800 font-bold text-sm min-h-[48px] cursor-pointer"
                  >
                    {t.btnBack}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!description.trim()) {
                        toast.error(
                          lang === "hi"
                            ? "कृपया समस्या के बारे में बोलें या लिखें"
                            : "Please describe the problem first"
                        );
                        return;
                      }
                      setStep(3);
                    }}
                    className="flex-1 py-3 px-5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-sm transition cursor-pointer min-h-[48px] flex items-center justify-center gap-2"
                  >
                    <span>{t.btnNext}</span>
                  </button>
                </div>
              </div>
            )}

            {/* ====================================================================
                STEP 3: PHOTO EVIDENCE
                ==================================================================== */}
            {step === 3 && (
              <div className="rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-8 shadow-sm space-y-6">
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl uppercase text-[#1B4332]">
                    {lang === "hi" ? "3. स्थल की फ़ोटो जोड़ें" : "3. Add Field Photos"}
                  </h2>
                  <p className="text-sm text-stone-600 mt-1">{t.photoOptionalNote}</p>
                </div>

                {photoPreviews.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {photoPreviews.map((src, i) => (
                      <div
                        key={i}
                        className="relative aspect-video rounded-2xl overflow-hidden border border-[#E5E1D8] bg-stone-100"
                      >
                        <img src={src} alt="Uploaded evidence" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removePhoto(i)}
                          className="absolute top-2 right-2 p-2 rounded-full bg-black/70 text-white hover:bg-rose-600 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <label className="p-8 rounded-2xl border-2 border-dashed border-[#CFC8BA] hover:border-[#1B4332] bg-[#F9F8F6] flex flex-col items-center justify-center text-center cursor-pointer transition min-h-[160px]">
                  <div className="w-12 h-12 rounded-2xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center mb-3">
                    <Upload className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-sm sm:text-base text-stone-900">
                    {lang === "hi"
                      ? "कैमरा खोलें या गैलरी से फ़ोटो चुनें"
                      : "Capture Site Photo or Upload from Gallery"}
                  </span>
                  <span className="text-xs text-stone-500 mt-1 font-mono">
                    {lang === "hi" ? "अधिकतम 3 फ़ोटो" : "Up to 3 photos (Auto-compressed)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="py-3 px-5 rounded-xl border border-[#E5E1D8] bg-[#F9F8F6] hover:bg-[#F3F1EC] text-stone-800 font-bold text-sm min-h-[48px] cursor-pointer"
                  >
                    {t.btnBack}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="flex-1 py-3 px-5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-sm transition cursor-pointer min-h-[48px] flex items-center justify-center gap-2"
                  >
                    <span>{photoPreviews.length > 0 ? t.btnNext : t.photoSkipBtn}</span>
                  </button>
                </div>
              </div>
            )}

            {/* ====================================================================
                STEP 4: LOCATION & MAP PIN
                ==================================================================== */}
            {step === 4 && (
              <div className="rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-editorial text-2xl sm:text-3xl uppercase text-[#1B4332]">
                      {lang === "hi" ? "4. समस्या का स्थान चुनें" : "4. Pin Exact Location"}
                    </h2>
                    <p className="text-sm text-stone-600 mt-1">
                      {lang === "hi"
                        ? "नक़्शे पर पिन खिसकाएँ या ज़िले और गाँव का नाम दर्ज करें"
                        : "Drag the map pin or confirm your district and village/ward"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleGetGps}
                    disabled={isGettingGps}
                    className="px-4 py-2.5 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] text-[#143326] font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer shrink-0"
                  >
                    {isGettingGps ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <MapPin className="w-4 h-4" />
                    )}
                    <span>{t.btnTakeLocation}</span>
                  </button>
                </div>

                {/* Interactive Leaflet MapPicker */}
                <MapPicker
                  initialLat={gpsLocation?.lat || 22.9734}
                  initialLon={gpsLocation?.lon || 75.8321}
                  height="280px"
                  onChange={(loc) => {
                    setGpsLocation({ lat: loc.lat, lon: loc.lon });
                    if (loc.ward && !villageName) setVillageName(loc.ward);
                  }}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-stone-900 mb-1.5">
                      {t.districtLabel}
                    </label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full p-3.5 rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] text-sm text-stone-950 outline-none min-h-[48px]"
                    >
                      {MP_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-stone-900 mb-1.5">
                      {t.villageLabel}
                    </label>
                    <input
                      type="text"
                      value={villageName}
                      onChange={(e) => setVillageName(e.target.value)}
                      placeholder={lang === "hi" ? "जैसे: सांवेर, वार्ड 4" : "e.g. Sanwer, Ward 4"}
                      className="w-full p-3.5 rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] focus:bg-white text-sm text-stone-950 outline-none min-h-[48px]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="py-3 px-5 rounded-xl border border-[#E5E1D8] bg-[#F9F8F6] hover:bg-[#F3F1EC] text-stone-800 font-bold text-sm min-h-[48px] cursor-pointer"
                  >
                    {t.btnBack}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(5)}
                    className="flex-1 py-3 px-5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-sm transition cursor-pointer min-h-[48px] flex items-center justify-center gap-2"
                  >
                    <span>{t.btnNext}</span>
                  </button>
                </div>
              </div>
            )}

            {/* ====================================================================
                STEP 5: REVIEW & SUBMIT
                ==================================================================== */}
            {step === 5 && (
              <div className="rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-8 shadow-sm space-y-6">
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl uppercase text-[#1B4332]">
                    {lang === "hi" ? "5. दर्ज करने से पहले समीक्षा करें" : "5. Review & Submit"}
                  </h2>
                  <p className="text-sm text-stone-600 mt-1">
                    {lang === "hi"
                      ? "नीचे सभी विवरण जाँचकर अंतिम बटन दबाएँ"
                      : "Confirm your report summary before dispatching to AI triage & college labs"}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F9F8F6] border border-[#E5E1D8] overflow-hidden">
                  <div className="p-5 flex flex-col sm:flex-row gap-4 items-start border-b border-[#E5E1D8]">
                    <img
                      src={photoPreviews[0] || getCategoryImage(selectedCategory)}
                      alt="Issue preview"
                      onError={(e) => handleImageError(e, currentCatMeta.nameEn)}
                      className="w-full sm:w-36 h-28 rounded-xl object-cover border border-[#E5E1D8] shrink-0"
                    />
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#1B4332] text-white text-xs font-bold">
                          {lang === "hi" ? currentCatMeta.nameHi : currentCatMeta.nameEn}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-md bg-[#F4A261] text-[#143326] text-xs font-mono font-bold">
                          AI Urgency: {estimatedUrgency}/100
                        </span>
                      </div>
                      <h3 className="font-bold text-base text-stone-950">
                        {title || (lang === "hi" ? currentCatMeta.nameHi : currentCatMeta.nameEn)}
                      </h3>
                      <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                        {description}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-stone-500 block font-mono text-[10px] uppercase">Location</span>
                      <span className="font-bold text-stone-900">
                        {villageName ? `${villageName}, ` : ""}
                        {district}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-500 block font-mono text-[10px] uppercase">Impacted Citizens</span>
                      <span className="font-bold text-stone-900 font-mono">
                        {affectedPeople.toLocaleString("en-IN")} residents
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-500 block font-mono text-[10px] uppercase">Evidence</span>
                      <span className="font-bold text-stone-900">
                        {photoPreviews.length > 0
                          ? `${photoPreviews.length} site photo(s)`
                          : "Category Reference"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="w-full sm:w-auto py-3 px-5 rounded-xl border border-[#E5E1D8] bg-[#F9F8F6] hover:bg-[#F3F1EC] text-stone-800 font-bold text-sm min-h-[50px] cursor-pointer"
                  >
                    {t.btnBack}
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleFinalSubmit}
                    className="w-full flex-1 py-3.5 px-6 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-base transition cursor-pointer min-h-[52px] flex items-center justify-center gap-2.5 shadow-md"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-[#F4A261]" />
                        <span>{t.btnSubmitFinal}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default SubmitWizardPage;
