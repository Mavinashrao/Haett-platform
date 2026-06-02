import { ApplicationSummary } from "@workspace/api-client-react";
import { XCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";

export default function RejectionView({ application }: { application: ApplicationSummary }) {
  const queryClient = useQueryClient();

  const handleReapply = () => {
    // Clear application status in cache to show the form
    queryClient.setQueryData(getGetMeQueryKey(), (old: any) => {
      if (!old) return old;
      return { ...old, application: null };
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="haett-card w-full max-w-[560px] p-10 text-center animate-fade-up">
        
        <div className="w-16 h-16 mx-auto bg-red-500/10 rounded-full flex items-center justify-center mb-6 animate-[slideInRight_0.4s_ease-out_forwards]" style={{ transform: 'translateY(-20px)', animationName: 'fadeUp' }}>
          <XCircle className="w-8 h-8 text-red-500" />
        </div>
        
        <h2 className="font-display text-2xl font-bold mb-6 text-white">Application Not Approved</h2>
        
        {application.rejection_reason && (
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg p-5 mb-6 text-left">
            <span className="block text-xs font-bold uppercase tracking-wider text-[var(--color-text-tertiary)] mb-2">Admin's note:</span>
            <p className="text-[var(--color-text-secondary)] italic text-sm">"{application.rejection_reason}"</p>
          </div>
        )}
        
        <p className="text-[var(--color-text-secondary)] text-base mb-8">
          You're welcome to update your application and reapply.
        </p>
        
        <Button 
          onClick={handleReapply}
          className="haett-btn-primary px-8"
        >
          Reapply &rarr;
        </Button>

      </div>
    </div>
  );
}
