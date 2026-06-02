import { Link } from "wouter";

export default function VisitorLanding() {
  return (
    <div className="min-h-screen bg-[#0A0A0F] text-[#F5F5F7] flex flex-col">

      {/* ── Navbar ─────────────────────────────────────────────── */}
      <header className="px-6 md:px-10 py-5 flex justify-between items-center border-b border-white/5 animate-fade-up">
        <div className="font-display font-bold text-2xl tracking-tight text-[#FF6B35]">HAETT</div>
        <div className="flex items-center gap-3">
          {/* Admin Portal button — clearly distinct */}
          <Link href="/login?role=admin">
            <button className="flex items-center gap-1.5 text-sm font-medium text-[#9CA3AF] hover:text-[#F5F5F7] border border-white/10 hover:border-white/20 px-4 py-2 rounded-full transition-all">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Admin Portal
            </button>
          </Link>
          <Link href="/login">
            <button className="text-sm font-bold font-display text-white bg-[#FF6B35] hover:bg-[#FF8C5A] px-5 py-2 rounded-full transition-all">
              Partner Login
            </button>
          </Link>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 max-w-5xl mx-auto w-full text-center">
        <div
          className="inline-flex items-center gap-2 bg-[#FF6B35]/10 border border-[#FF6B35]/20 text-[#FF6B35] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-8 animate-fade-up"
          style={{ animationDelay: "100ms" }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B35] animate-pulse" />
          Affiliate Partner Programme
        </div>

        <h1
          className="font-display text-5xl md:text-7xl font-extrabold tracking-tight mb-6 animate-fade-up"
          style={{ animationDelay: "150ms" }}
        >
          Grow Together.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B35] to-[#FFD166]">
            Earn Together.
          </span>
        </h1>

        <p
          className="text-lg md:text-xl text-[#9CA3AF] max-w-2xl mx-auto mb-12 animate-fade-up leading-relaxed"
          style={{ animationDelay: "300ms" }}
        >
          Join the Haett partner programme to bring premium meal-delivery experiences to your audience.
          Earn commissions, offer exclusive discounts, and grow with a brand that values quality above all.
        </p>

        <div className="animate-fade-up" style={{ animationDelay: "450ms" }}>
          <Link href="/login">
            <button className="font-display font-bold text-white text-lg bg-[#FF6B35] hover:bg-[#FF8C5A] px-10 py-4 rounded-full transition-all shadow-[0_0_30px_rgba(255,107,53,0.3)] hover:shadow-[0_0_40px_rgba(255,107,53,0.5)]">
              Become a Partner →
            </button>
          </Link>
        </div>

        {/* ── Feature cards ────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-20">
          {[
            { icon: "🎟️", title: "Unique Discount Codes", body: "Custom, memorable codes for your audience — seamless at checkout." },
            { icon: "📊", title: "Real-time Tracking", body: "Monitor code usage, performance, and earnings live from your dashboard." },
            { icon: "🎁", title: "Monthly Rewards", body: "Tiered benefits, exclusive tastings, and premium brand merch." },
          ].map((card, i) => (
            <div
              key={card.title}
              className="bg-[#13131A] border border-white/8 rounded-2xl p-8 text-left"
              style={{ opacity: 0, animation: `fadeUp 0.5s ease forwards ${600 + i * 120}ms` }}
            >
              <div className="text-3xl mb-5">{card.icon}</div>
              <h3 className="font-display font-bold text-lg mb-2 text-white">{card.title}</h3>
              <p className="text-[#9CA3AF] text-sm leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>
      </main>

      {/* ── Footer — Admin entry ────────────────────────────────── */}
      <footer className="border-t border-white/5 px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs text-[#6B7280]">© 2026 Haett. All rights reserved.</span>
        <Link href="/login?role=admin">
          <button className="flex items-center gap-2 text-xs text-[#6B7280] hover:text-[#FF6B35] transition-colors group">
            <svg className="w-3.5 h-3.5 group-hover:text-[#FF6B35]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Admin Dashboard Login
          </button>
        </Link>
      </footer>
    </div>
  );
}
