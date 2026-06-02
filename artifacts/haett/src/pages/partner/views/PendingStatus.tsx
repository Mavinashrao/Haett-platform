import { ApplicationSummary } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Hourglass } from "lucide-react";
import NavBar from "@/components/NavBar";

export default function PendingStatus({ application }: { application: ApplicationSummary }) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavBar />
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="relative animate-fade-up max-w-[520px] w-full">
          <div className="absolute -inset-[2px] bg-gradient-to-r from-[var(--color-brand-primary)] to-[var(--color-brand-accent)] rounded-[18px] opacity-30 animate-pulse-glow pointer-events-none" />

          <div className="haett-card relative p-10 text-center w-full bg-[var(--color-bg-secondary)] z-10">
            <div className="w-16 h-16 mx-auto bg-[var(--color-brand-primary)]/10 rounded-full flex items-center justify-center mb-6 animate-scale-pop">
              <Hourglass className="w-8 h-8 text-[var(--color-brand-primary)] animate-[spin_4s_linear_infinite]" />
            </div>

            <h2 className="font-display text-2xl font-bold mb-4 text-white">Application Under Review</h2>

            <p className="text-[var(--color-text-secondary)] text-base leading-relaxed mb-8">
              We've received your application and our team is reviewing it. You'll hear back within 3–5 business days.
            </p>

            <div className="inline-flex items-center px-4 py-2 rounded-full bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-[var(--color-text-tertiary)] text-sm font-medium">
              Applied on: {format(new Date(application.applied_at), "MMMM d, yyyy")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
