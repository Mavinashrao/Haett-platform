import { useState } from "react";
import { useLocation } from "wouter";
import { useLogin, useRegister } from "@workspace/api-client-react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const [, setLocation] = useLocation();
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
        onError: () => {
          toast.error("Invalid email or password.");
        },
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
        onError: () => {
          toast.error("Registration failed. That email may already be in use.");
        },
      }
    );
  };

  const switchMode = () => {
    setIsRegister((v) => !v);
    setLoginErrors({});
    setRegErrors({});
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center p-4">
      <div className="haett-card w-full max-w-md p-8 animate-fade-up">
        <h1 className="font-display text-2xl font-bold mb-6 text-[#F5F5F7]">
          {isRegister ? "Create an account" : "Welcome back"}
        </h1>

        {isRegister ? (
          <form onSubmit={handleRegister} className="space-y-4" noValidate>
            <div className="space-y-1">
              <label className="block text-sm text-[#9CA3AF]" htmlFor="reg-name">Name</label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full rounded-xl px-4 py-2.5 text-sm text-[#F5F5F7] bg-[#1C1C27] border border-white/10 outline-none focus:border-[#FF6B35]/60 focus:ring-2 focus:ring-[#FF6B35]/20 transition-all placeholder:text-[#4B5563]"
              />
              {regErrors.name && <p className="text-xs text-red-400">{regErrors.name}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-sm text-[#9CA3AF]" htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                className="w-full rounded-xl px-4 py-2.5 text-sm text-[#F5F5F7] bg-[#1C1C27] border border-white/10 outline-none focus:border-[#FF6B35]/60 focus:ring-2 focus:ring-[#FF6B35]/20 transition-all placeholder:text-[#4B5563]"
              />
              {regErrors.email && <p className="text-xs text-red-400">{regErrors.email}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-sm text-[#9CA3AF]" htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                className="w-full rounded-xl px-4 py-2.5 text-sm text-[#F5F5F7] bg-[#1C1C27] border border-white/10 outline-none focus:border-[#FF6B35]/60 focus:ring-2 focus:ring-[#FF6B35]/20 transition-all placeholder:text-[#4B5563]"
              />
              {regErrors.password && <p className="text-xs text-red-400">{regErrors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="w-full mt-2 py-3 rounded-xl font-display font-bold text-white bg-[#FF6B35] hover:bg-[#FF8C5A] disabled:opacity-60 transition-all flex items-center justify-center gap-2"
            >
              {registerMutation.isPending && <Loader2 className="animate-spin w-4 h-4" />}
              {registerMutation.isPending ? "Creating account…" : "Create Account"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4" noValidate>
            <div className="space-y-1">
              <label className="block text-sm text-[#9CA3AF]" htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-xl px-4 py-2.5 text-sm text-[#F5F5F7] bg-[#1C1C27] border border-white/10 outline-none focus:border-[#FF6B35]/60 focus:ring-2 focus:ring-[#FF6B35]/20 transition-all placeholder:text-[#4B5563]"
              />
              {loginErrors.email && <p className="text-xs text-red-400">{loginErrors.email}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-sm text-[#9CA3AF]" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full rounded-xl px-4 py-2.5 text-sm text-[#F5F5F7] bg-[#1C1C27] border border-white/10 outline-none focus:border-[#FF6B35]/60 focus:ring-2 focus:ring-[#FF6B35]/20 transition-all placeholder:text-[#4B5563]"
              />
              {loginErrors.password && <p className="text-xs text-red-400">{loginErrors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full mt-2 py-3 rounded-xl font-display font-bold text-white bg-[#FF6B35] hover:bg-[#FF8C5A] disabled:opacity-60 transition-all flex items-center justify-center gap-2"
            >
              {loginMutation.isPending && <Loader2 className="animate-spin w-4 h-4" />}
              {loginMutation.isPending ? "Logging in…" : "Login"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[#9CA3AF]">
          {isRegister ? "Already have an account? " : "Don't have an account? "}
          <button
            type="button"
            onClick={switchMode}
            className="text-[#FF6B35] hover:text-[#FF8C5A] font-medium transition-colors"
          >
            {isRegister ? "Log in" : "Register"}
          </button>
        </p>
      </div>
    </div>
  );
}
