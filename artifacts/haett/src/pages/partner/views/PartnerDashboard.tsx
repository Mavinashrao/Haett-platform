import { useGetPartnerDashboard, MeResponse, DiscountCode } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Tag, BarChart3, Gift, Copy, CheckCircle2, Ticket } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import NavBar from "@/components/NavBar";

function AnimatedCounter({ value, prefix = "" }: { value: number, prefix?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) {
      setCount(end);
      return;
    }
    
    let totalDuration = 400; // 400ms
    let startTime: number | null = null;
    
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / totalDuration, 1);
      // easeOutQuart
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeProgress * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setCount(end);
      }
    };
    
    window.requestAnimationFrame(step);
  }, [value]);

  return <>{prefix}{count.toLocaleString("en-IN")}</>;
}

function CodeCard({ code, index }: { code: DiscountCode, index: number }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div 
      className="haett-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-up opacity-0"
      style={{ animationDelay: `${index * 80}ms`, animationFillMode: "forwards" }}
    >
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-2">
          <h3 className="font-mono text-xl font-bold text-white tracking-wider">{code.code}</h3>
          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
            code.is_active 
              ? "bg-[var(--color-status-approved)]/10 text-[var(--color-status-approved)] border border-[var(--color-status-approved)]/20" 
              : "bg-[var(--color-status-rejected)]/10 text-[var(--color-status-rejected)] border border-[var(--color-status-rejected)]/20"
          }`}>
            {code.is_active ? "Active" : "Inactive"}
          </span>
        </div>
        
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--color-text-secondary)]">
          <span className="font-medium text-[var(--color-brand-primary)]">
            {code.discount_type === "percentage" ? `${code.discount_value}% off` : `₹${code.discount_value} off`}
          </span>
          <span className="w-1 h-1 rounded-full bg-[var(--color-text-tertiary)]"></span>
          <span>{code.times_used} uses</span>
          <span className="w-1 h-1 rounded-full bg-[var(--color-text-tertiary)]"></span>
          <span>{code.expires_at ? `Expires ${format(new Date(code.expires_at), "MMM d, yyyy")}` : "No expiry"}</span>
        </div>
      </div>
      
      <Button 
        variant="outline" 
        size="sm" 
        onClick={handleCopy}
        className="shrink-0 rounded-full haett-btn-secondary"
      >
        {copied ? <CheckCircle2 className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
        {copied ? "Copied!" : "Copy"}
      </Button>
    </div>
  );
}

export default function PartnerDashboard({ me }: { me: MeResponse }) {
  const { data: dashboard, isLoading } = useGetPartnerDashboard();

  if (isLoading || !dashboard) {
    return (
      <div className="min-h-screen bg-background p-8 max-w-6xl mx-auto">
        <div className="h-20 w-1/3 rounded-lg mb-8 shimmer-skeleton"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="h-32 rounded-xl shimmer-skeleton"></div>
          <div className="h-32 rounded-xl shimmer-skeleton"></div>
          <div className="h-32 rounded-xl shimmer-skeleton"></div>
        </div>
        <div className="h-8 w-1/4 rounded-lg mb-6 shimmer-skeleton"></div>
        <div className="space-y-4">
          <div className="h-24 rounded-xl shimmer-skeleton"></div>
          <div className="h-24 rounded-xl shimmer-skeleton"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <NavBar userName={me.name} />
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-20">

        <header className="mb-12 animate-fade-up">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-3">
            Welcome back, {me.name} <span className="inline-block animate-[bounce_2s_infinite]">👋</span>
          </h1>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
              {dashboard.partner.partner_type.replace("_", " ")}
            </span>
            {dashboard.partner.approved_at && (
              <span className="text-sm text-[var(--color-text-tertiary)]">
                Partner since {format(new Date(dashboard.partner.approved_at), "MMMM yyyy")}
              </span>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="haett-card p-6 animate-fade-up" style={{ animationDelay: "100ms" }}>
            <div className="flex items-center gap-4 mb-4 text-[var(--color-text-secondary)]">
              <div className="p-2 rounded-lg bg-[var(--color-bg-primary)]">
                <Tag className="w-5 h-5" />
              </div>
              <h3 className="font-medium text-sm uppercase tracking-wider">Total Codes</h3>
            </div>
            <div className="font-display text-4xl font-bold text-white">
              <AnimatedCounter value={dashboard.summary.total_codes} />
            </div>
          </div>
          
          <div className="haett-card p-6 animate-fade-up" style={{ animationDelay: "200ms" }}>
            <div className="flex items-center gap-4 mb-4 text-[var(--color-text-secondary)]">
              <div className="p-2 rounded-lg bg-[var(--color-bg-primary)]">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="font-medium text-sm uppercase tracking-wider">Total Uses</h3>
            </div>
            <div className="font-display text-4xl font-bold text-white">
              <AnimatedCounter value={dashboard.summary.total_uses} />
            </div>
          </div>
          
          <div className="haett-card p-6 animate-fade-up" style={{ animationDelay: "300ms" }}>
            <div className="flex items-center gap-4 mb-4 text-[var(--color-text-secondary)]">
              <div className="p-2 rounded-lg bg-[var(--color-bg-primary)]">
                <Gift className="w-5 h-5" />
              </div>
              <h3 className="font-medium text-sm uppercase tracking-wider">Discount Given</h3>
            </div>
            <div className="font-display text-4xl font-bold text-white">
              <AnimatedCounter value={dashboard.summary.total_discount_given} prefix="₹" />
            </div>
          </div>
        </div>

        <div className="animate-fade-up" style={{ animationDelay: "400ms" }}>
          <h2 className="font-display text-2xl font-bold text-white mb-6">Your Discount Codes</h2>
          
          {dashboard.codes.length === 0 ? (
            <div className="haett-card p-12 flex flex-col items-center justify-center text-center border-dashed">
              <div className="w-16 h-16 rounded-full bg-[var(--color-bg-primary)] flex items-center justify-center mb-4">
                <Ticket className="w-8 h-8 text-[var(--color-text-tertiary)]" />
              </div>
              <h3 className="font-display text-xl font-bold text-white mb-2">No codes yet</h3>
              <p className="text-[var(--color-text-secondary)]">Your discount codes will appear here once generated.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {dashboard.codes.map((code, index) => (
                <CodeCard key={code.id} code={code} index={index + 5} />
              ))}
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}
