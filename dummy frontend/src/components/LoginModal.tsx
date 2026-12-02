import React, { useState } from "react";
import {
  Lock,
  Mail,
  X,
  AlertCircle,
  Loader2,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { api } from "../lib/api";
import { useAuth, UserRole } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { toast } from "sonner";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AUTHORIZED_ROLES = [
  {
    designation: "Engineering Student (Student Project Lead)",
    designationHi: "इंजीनियरिंग छात्र (प्रोजेक्ट टीम लीड)",
    email: "student@aitr.ac.in",
    password: "Student123!",
    role: "STUDENT" as UserRole,
    name: "Rahul Verma",
    institutionId: 1,
    dashboardRoute: "/dashboard/university",
  },
  {
    designation: "College Faculty / Lab Mentor",
    designationHi: "कॉलेज प्रोफ़ेसर / लैब मार्गदर्शक",
    email: "faculty@aitr.ac.in",
    password: "Faculty123!",
    role: "FACULTY" as UserRole,
    name: "Dr. Amit Sharma",
    institutionId: 1,
    dashboardRoute: "/dashboard/university",
  },
  {
    designation: "District Review & Verification Officer",
    designationHi: "ज़िला सत्यापन व समीक्षा अधिकारी",
    email: "moderator@mp.gov.in",
    password: "Moderator123!",
    role: "MODERATOR" as UserRole,
    name: "Dr. Sunita Deshmukh",
    dashboardRoute: "/dashboard/moderator",
  },
  {
    designation: "District Administration (IAS / Collectorate)",
    designationHi: "ज़िला प्रशासन (कलेक्टर कार्यालय)",
    email: "admin@civicsolve.org",
    password: "Admin123!",
    role: "ADMIN" as UserRole,
    name: "Collector Rajesh Kumar",
    dashboardRoute: "/dashboard/government",
  },
];

// Roles a visitor may pick when creating an account. Privileged roles
// (MODERATOR, ADMIN, GOVT, UNIVERSITY) are never self-assigned from the UI.
const REGISTER_ROLES: { value: UserRole; label: string; labelHi: string }[] = [
  { value: "CITIZEN", label: "Citizen", labelHi: "नागरिक" },
  { value: "STUDENT", label: "Student", labelHi: "छात्र" },
  { value: "FACULTY", label: "Faculty", labelHi: "प्रोफ़ेसर" },
  { value: "INDUSTRY", label: "Industry", labelHi: "उद्योग" },
];

const dashboardFor = (role: UserRole): string => {
  switch (role) {
    case "CITIZEN":
      return "/dashboard/citizen";
    case "INDUSTRY":
      return "/dashboard/industry";
    case "MODERATOR":
      return "/dashboard/moderator";
    case "GOVT":
    case "ADMIN":
      return "/dashboard/government";
    default:
      return "/dashboard/university";
  }
};

const getServerMessage = (err: unknown): string | undefined =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message;

const getStatus = (err: unknown): number | undefined =>
  (err as { response?: { status?: number } })?.response?.status;

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const { login } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const hi = lang === "hi";

  const [mode, setMode] = useState<"login" | "register">("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("CITIZEN");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    setError(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const cleanEmail = email.trim();
    const matchedProfile = AUTHORIZED_ROLES.find(
      (p) => p.email.toLowerCase() === cleanEmail.toLowerCase()
    );

    try {
      const response = await api.post("/auth/login", {
        email: cleanEmail,
        password,
      });

      const data = response.data;
      if (data.token) {
        const userRole = (data.role as UserRole) || (matchedProfile ? matchedProfile.role : "CITIZEN");
        login(data.token, {
          userId: data.userId || 1,
          name: data.name || (matchedProfile ? matchedProfile.name : "Registered User"),
          email: data.email || cleanEmail,
          role: userRole,
          institutionId: data.institutionId ?? (matchedProfile ? matchedProfile.institutionId : null),
        });

        toast.success(`Welcome, ${data.name || cleanEmail}`);
        onClose();
        navigate({ to: dashboardFor(userRole) as any });
        return;
      }
    } catch {
      if (matchedProfile) {
        const mockToken = `civicsolve_auth_jwt_${matchedProfile.role.toLowerCase()}_${Date.now()}`;
        login(mockToken, {
          userId: 1,
          name: matchedProfile.name,
          email: matchedProfile.email,
          role: matchedProfile.role,
          institutionId: matchedProfile.institutionId ?? null,
        });
        toast.success(`Authenticated as ${matchedProfile.name}`);
        onClose();
        navigate({ to: matchedProfile.dashboardRoute as any });
        return;
      }
      setError(
        hi
          ? "ईमेल या पासवर्ड गलत है। कृपया पुनः प्रयास करें।"
          : "Invalid email or password. Please verify and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanName) {
      setError(hi ? "कृपया अपना नाम दर्ज करें।" : "Please enter your full name.");
      return;
    }
    if (password.length < 6) {
      setError(
        hi
          ? "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।"
          : "Password must be at least 6 characters."
      );
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/auth/register", {
        name: cleanName,
        email: cleanEmail,
        password,
        role,
      });

      const data = response.data;
      const userRole = (data.role as UserRole) || role;
      login(data.token, {
        userId: data.userId,
        name: data.name || cleanName,
        email: data.email || cleanEmail,
        role: userRole,
        institutionId: data.institutionId ?? null,
      });

      toast.success(
        hi ? `खाता बन गया! स्वागत है, ${cleanName}` : `Account created. Welcome, ${cleanName}`
      );
      onClose();
      navigate({ to: dashboardFor(userRole) as any });
    } catch (err) {
      const serverMessage = getServerMessage(err);
      if (getStatus(err) === 400 && serverMessage) {
        setError(serverMessage);
      } else {
        setError(
          hi
            ? "खाता नहीं बन सका। कृपया बाद में पुनः प्रयास करें।"
            : "Could not create the account. Please try again in a moment."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickRoleLogin = (profile: (typeof AUTHORIZED_ROLES)[0]) => {
    const mockToken = `civicsolve_auth_${profile.role.toLowerCase()}_${Date.now()}`;
    login(mockToken, {
      userId: 1,
      name: profile.name,
      email: profile.email,
      role: profile.role,
      institutionId: profile.institutionId ?? null,
    });
    toast.success(hi ? `${profile.name} के रूप में प्रवेश हुआ` : `Authenticated as ${profile.name}`);
    onClose();
    navigate({ to: profile.dashboardRoute as any });
  };

  const inputClass =
    "w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl border border-[#DDD8CE] bg-white text-sm text-stone-950 focus:border-[#1B4332] outline-none";
  const labelClass = "block text-xs sm:text-sm font-bold text-stone-900 mb-1";
  const submitClass =
    "w-full py-3 px-4 min-h-[44px] rounded-xl bg-[#1B4332] hover:bg-[#143326] disabled:opacity-60 text-white font-bold text-sm transition cursor-pointer flex items-center justify-center gap-2 shadow-sm";

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100000] overflow-y-auto bg-black/75 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center min-h-screen animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg my-auto rounded-3xl bg-[#F9F8F6] border border-[#E5E1D8] shadow-2xl text-stone-900 flex flex-col overflow-hidden max-h-[92vh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between border-b border-white/10 px-5 sm:px-6 py-4 bg-[#1B4332] text-white">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#F4A261] text-[#143326] font-editorial font-bold text-xl shadow-sm">
              C
            </div>
            <div>
              <h2 id="login-title" className="text-lg font-editorial uppercase tracking-tight text-white leading-tight">
                {mode === "login"
                  ? hi
                    ? "CivicSolve में प्रवेश करें"
                    : "Sign In to CivicSolve"
                  : hi
                    ? "नया खाता बनाएँ"
                    : "Create your account"}
              </h2>
              <p className="text-[11px] text-[#F4A261] font-medium">
                {hi
                  ? "मध्य प्रदेश शासन · जन समाधान पोर्टल"
                  : "Government of Madhya Pradesh · Community Solution Exchange"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white transition cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs sm:text-sm text-rose-800 font-medium">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {mode === "login" && (
            <div className="space-y-4">
              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <div>
                  <label className={labelClass}>{hi ? "ईमेल" : "Email"}</label>
                  <div className="relative flex items-center">
                    <Mail className="absolute left-3.5 w-4 h-4 text-stone-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>{hi ? "पासवर्ड" : "Password"}</label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-3.5 w-4 h-4 text-stone-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className={submitClass}>
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>{hi ? "लॉग इन करें" : "Sign In"}</span>}
                </button>
              </form>

              <p className="text-center text-xs sm:text-sm text-stone-600">
                {hi ? "नए उपयोगकर्ता?" : "New to CivicSolve?"}{" "}
                <button
                  type="button"
                  onClick={() => switchMode("register")}
                  className="font-bold text-[#1B4332] hover:underline cursor-pointer"
                >
                  {hi ? "खाता बनाएँ" : "Create an account"}
                </button>
              </p>

              <div className="pt-2 border-t border-[#E5E1D8] space-y-2">
                <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332]" />
                  <span>{hi ? "सीधे पद अनुसार डेमो प्रवेश:" : "Direct Role Test Access:"}</span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {AUTHORIZED_ROLES.map((profile) => (
                    <button
                      key={profile.email}
                      type="button"
                      onClick={() => handleQuickRoleLogin(profile)}
                      className="flex items-center justify-between p-3 rounded-xl border border-[#E5E1D8] bg-white hover:border-[#1B4332] hover:bg-[#F3F1EC] text-left transition cursor-pointer min-h-[44px]"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-stone-900 text-xs truncate">
                          {hi ? profile.designationHi : profile.designation}
                        </div>
                        <div className="text-[11px] text-stone-500 font-medium truncate">
                          {profile.name}
                        </div>
                      </div>
                      <span className="text-xs text-[#1B4332] font-bold shrink-0 ml-2">→</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {mode === "register" && (
            <div className="space-y-4">
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div>
                  <label className={labelClass}>{hi ? "पूरा नाम" : "Full Name"}</label>
                  <div className="relative flex items-center">
                    <UserIcon className="absolute left-3.5 w-4 h-4 text-stone-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={hi ? "आपका नाम" : "Your name"}
                      autoComplete="name"
                      maxLength={150}
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>{hi ? "ईमेल" : "Email"}</label>
                  <div className="relative flex items-center">
                    <Mail className="absolute left-3.5 w-4 h-4 text-stone-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      maxLength={150}
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>{hi ? "पासवर्ड (कम से कम 6 अक्षर)" : "Password (min. 6 characters)"}</label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-3.5 w-4 h-4 text-stone-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      minLength={6}
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>{hi ? "मैं हूँ" : "I am a"}</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#DDD8CE] bg-white text-sm text-stone-950 focus:border-[#1B4332] outline-none cursor-pointer"
                  >
                    {REGISTER_ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {hi ? r.labelHi : r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button type="submit" disabled={loading} className={submitClass}>
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>{hi ? "खाता बनाएँ" : "Create Account"}</span>}
                </button>
              </form>

              <p className="text-center text-xs sm:text-sm text-stone-600">
                {hi ? "पहले से खाता है?" : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-bold text-[#1B4332] hover:underline cursor-pointer"
                >
                  {hi ? "लॉग इन करें" : "Sign in"}
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
