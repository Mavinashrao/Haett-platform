import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useLogin, useRegister } from "@workspace/api-client-react";
import { toast } from "sonner";
import { Loader2, ShieldCheck } from "lucide-react";

const inputClass =
  "w-full rounded-xl px-4 py-2.5 text-sm text-[#F5F5F7] bg-[#1C1C27] border border-white/10 outline-none focus:border-[#FF6B35]/60 focus:ring-2 focus:ring-[#FF6B35]/20 transition-all placeholder:text-[#4B5563]";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const isAdminEntry = new URLSearchParams(search).get("role") === "admin";

  const [isRegister, setIsRegister] = useState(false);
  const loginMutation = useLogin();
  const registerMutation = useRegister();

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});

  // Auto-fill admin credentials when coming from Admin Portal link
  useEffect(() => {
    if (isAdminEntry) {
      setLoginEmail("admin@haett.com");
      setLoginPassword("admin123");
    }
  }, [isAdminEntry]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!loginEmail) errors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(loginEmail)) errors.email = "Enter a valid email";
    if (!loginPassword) errors.password = "Password is required";
    if (Object.keys(errors).length) { setLoginErrors(errors); return; }
    setLoginErrors({});
    loginMutation.mutate(
      { data: { email: loginEmail, password: loginPassword } },
      {
        onSuccess: (data) => {
          localStorage.setItem("haett_token", data.token);
          setLocation("/partner");
        },
        onError: () => toast.error("Invalid email or password."),
      }
    );
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!regName.trim()) errors.name = "Name is required";
    if (!regEmail) errors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(regEmail)) errors.email = "Enter a valid email";
    if (!regPassword || regPassword.length < 6) errors.password = "Password must be at least 6 characters";
    if (Object.keys(errors).length) { setRegErrors(errors); return; }
    setRegErrors({});
    registerMutation.mutate(
      { data: { name: regName.trim(), email: regEmail, password: regPassword } },
      {
        onSuccess: (data) => {
          localStorage.setItem("haett_token", data.token);
          setLocation("/partner");
        },
        onError: () => toast.error("Registration failed. That email may already be in use."),
      }
    );
  };

  const quickFill = (email: string, password: string) => {
    setLoginEmail(email);
    setLoginPassword(password);
    setIsRegister(false);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">

        {/* ── Admin banner (shown when coming from Admin Portal) ─── */}
        {isAdminEntry && !isRegister && (
          <div className="flex items-center gap-3 bg-[#FF6B35]/10 border border-[#FF6B35]/30 rounded-2xl px-5 py-4 animate-fade-up">
            <ShieldCheck className="w-5 h-5 text-[#FF6B35] shrink-0" />
            <div>
              <p className="text-sm font-bold text-[#FF6B35]">Admin Portal</p>
              <p className="text-xs text-[#9CA3AF] mt-0.5">Credentials are pre-filled. Click Login to access the admin dashboard.</p>
            </div>
          </div>
        )}

        {/* ── Main card ───────────────────────────────────────── */}
        <div className="haett-card p-8 animate-fade-up">
          <h1 className="font-display text-2xl font-bold mb-1 text-[#F5F5F7]">
            {isRegister ? "Create an account" : isAdminEntry ? "Admin Sign In" : "Welcome back"}
          </h1>
          <p className="text-sm text-[#6B7280] mb-7">
            {isRegister
              ? "Start your partner journey with Haett."
              : isAdminEntry
              ? "Sign in to manage partner applications."
              : "Sign in to your Haett partner account."}
          </p>

          {isRegister ? (
            <form onSubmit={handleRegister} className="space-y-4" noValidate>
              <div>
                <label className="block text-sm text-[#9CA3AF] mb-1" htmlFor="reg-name">Name</label>
                <input id="reg-name" type="text" autoComplete="name" placeholder="Your name"
                  value={regName} onChange={(e) => setRegName(e.target.value)} className={inputClass} />
                {regErrors.name && <p className="text-xs text-red-400 mt-1">{regErrors.name}</p>}
              </div>
              <div>
                <label className="block text-sm text-[#9CA3AF] mb-1" htmlFor="reg-email">Email</label>
                <input id="reg-email" type="email" autoComplete="email" placeholder="you@example.com"
                  value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className={inputClass} />
                {regErrors.email && <p className="text-xs text-red-400 mt-1">{regErrors.email}</p>}
              </div>
              <div>
                <label className="block text-sm text-[#9CA3AF] mb-1" htmlFor="reg-password">Password</label>
                <input id="reg-password" type="password" autoComplete="new-password" placeholder="At least 6 characters"
                  value={regPassword} onChange={(e) => setRegPassword(e.target.value)} className={inputClass} />
                {regErrors.password && <p className="text-xs text-red-400 mt-1">{regErrors.password}</p>}
              </div>
              <button type="submit" disabled={registerMutation.isPending}
                className="w-full mt-2 py-3 rounded-xl font-display font-bold text-white bg-[#FF6B35] hover:bg-[#FF8C5A] disabled:opacity-60 transition-all flex items-center justify-center gap-2">
                {registerMutation.isPending && <Loader2 className="animate-spin w-4 h-4" />}
                {registerMutation.isPending ? "Creating account…" : "Create Account"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              <div>
                <label className="block text-sm text-[#9CA3AF] mb-1" htmlFor="login-email">Email</label>
                <input id="login-email" type="email" autoComplete="email" placeholder="you@example.com"
                  value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className={inputClass} />
                {loginErrors.email && <p className="text-xs text-red-400 mt-1">{loginErrors.email}</p>}
              </div>
              <div>
                <label className="block text-sm text-[#9CA3AF] mb-1" htmlFor="login-password">Password</label>
                <input id="login-password" type="password" autoComplete="current-password" placeholder="••••••••"
                  value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className={inputClass} />
                {loginErrors.password && <p className="text-xs text-red-400 mt-1">{loginErrors.password}</p>}
              </div>
              <button type="submit" disabled={loginMutation.isPending}
                className="w-full mt-2 py-3 rounded-xl font-display font-bold text-white bg-[#FF6B35] hover:bg-[#FF8C5A] disabled:opacity-60 transition-all flex items-center justify-center gap-2">
                {loginMutation.isPending && <Loader2 className="animate-spin w-4 h-4" />}
                {loginMutation.isPending ? "Logging in…" : "Login"}
              </button>
            </form>
          )}

          {!isRegister && (
            <p className="mt-5 text-center text-sm text-[#9CA3AF]">
              Don't have an account?{" "}
              <button type="button" onClick={() => { setIsRegister(true); setLoginErrors({}); }}
                className="text-[#FF6B35] hover:text-[#FF8C5A] font-medium transition-colors">
                Register
              </button>
            </p>
          )}
          {isRegister && (
            <p className="mt-5 text-center text-sm text-[#9CA3AF]">
              Already have an account?{" "}
              <button type="button" onClick={() => { setIsRegister(false); setRegErrors({}); }}
                className="text-[#FF6B35] hover:text-[#FF8C5A] font-medium transition-colors">
                Log in
              </button>
            </p>
          )}
        </div>

        {/* ── Demo credentials panel ───────────────────────────── */}
        {!isRegister && (
          <div className="haett-card p-5 animate-fade-up" style={{ animationDelay: "100ms" }}>
            <p className="text-xs font-bold uppercase tracking-widest text-[#6B7280] mb-3">Quick Access — Demo Accounts</p>
            <div className="space-y-2">
              {[
                { label: "Admin", sublabel: "Full admin dashboard", email: "admin@haett.com", password: "admin123", accent: "#FF6B35" },
                { label: "Approved Partner", sublabel: "Partner dashboard + codes", email: "approved@haett.com", password: "approved123", accent: "#10B981" },
                { label: "Pending User", sublabel: "Application under review", email: "user@haett.com", password: "user123", accent: "#3B82F6" },
              ].map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => quickFill(acc.email, acc.password)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#1C1C27] hover:bg-[#22222F] border border-white/5 hover:border-white/10 transition-all group text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: acc.accent }} />
                    <div>
                      <p className="text-sm font-semibold text-[#F5F5F7]">{acc.label}</p>
                      <p className="text-xs text-[#6B7280]">{acc.sublabel}</p>
                    </div>
                  </div>
                  <span className="text-xs text-[#6B7280] group-hover:text-[#FF6B35] transition-colors font-mono">
                    Fill →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
