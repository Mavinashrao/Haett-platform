import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function VisitorLanding() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="px-8 py-6 flex justify-between items-center animate-fade-up" style={{ animationDelay: "0ms" }}>
        <div className="font-display font-bold text-2xl tracking-tight text-[var(--color-brand-primary)]">
          HAETT
        </div>
        <Link href="/login">
          <Button variant="outline" className="rounded-full haett-btn-secondary px-6">
            Login
          </Button>
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 max-w-5xl mx-auto w-full text-center">
        <h1 
          className="font-display text-5xl md:text-7xl font-extrabold tracking-tight mb-6 animate-fade-up"
          style={{ animationDelay: "150ms" }}
        >
          Grow Together.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-brand-primary)] to-[var(--color-brand-accent)]">
            Earn Together.
          </span>
        </h1>
        
        <p 
          className="text-lg md:text-xl text-[var(--color-text-secondary)] max-w-2xl mx-auto mb-12 animate-fade-up leading-relaxed"
          style={{ animationDelay: "300ms" }}
        >
          Join the Haett partner programme to bring premium meal-delivery experiences to your audience. Earn commissions, offer exclusive discounts, and partner with a brand that values quality above all.
        </p>

        <div 
          className="animate-fade-up w-full flex justify-center mb-24"
          style={{ animationDelay: "450ms" }}
        >
          <Link href="/login">
            <Button className="haett-btn-primary text-lg px-8 py-6 rounded-full animate-[pulseGlow_2s_infinite]">
              Become a Partner &rarr;
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-auto">
          <div className="haett-card p-8 text-left animate-[slideInRight_0.4s_ease-out_forwards]" style={{ animationDelay: "600ms", opacity: 0 }}>
            <div className="w-12 h-12 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center mb-6 text-[var(--color-brand-primary)] text-2xl">
              🎟️
            </div>
            <h3 className="font-display font-bold text-xl mb-3 text-white">Unique Discount Codes</h3>
            <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">
              Create custom, memorable codes for your audience to use seamlessly at checkout.
            </p>
          </div>

          <div className="haett-card p-8 text-left animate-[slideInRight_0.4s_ease-out_forwards]" style={{ animationDelay: "750ms", opacity: 0 }}>
            <div className="w-12 h-12 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center mb-6 text-[var(--color-brand-primary)] text-2xl">
              📊
            </div>
            <h3 className="font-display font-bold text-xl mb-3 text-white">Real-time Tracking</h3>
            <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">
              Monitor your code usage, performance, and earnings live from your dashboard.
            </p>
          </div>

          <div className="haett-card p-8 text-left animate-[slideInRight_0.4s_ease-out_forwards]" style={{ animationDelay: "900ms", opacity: 0 }}>
            <div className="w-12 h-12 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center mb-6 text-[var(--color-brand-primary)] text-2xl">
              🎁
            </div>
            <h3 className="font-display font-bold text-xl mb-3 text-white">Monthly Rewards</h3>
            <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">
              Unlock tiered benefits, exclusive tasting sessions, and premium brand merch.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
