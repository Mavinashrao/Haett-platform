import { useState } from "react";
import { 
  useListAdminApplications, 
  useApproveApplication, 
  useRejectApplication,
  useToggleDiscountCode,
  ListAdminApplicationsStatus,
  AdminApplication,
  MeResponse,
  getListAdminApplicationsQueryKey
} from "@workspace/api-client-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Loader2, ExternalLink, Inbox } from "lucide-react";
import { toast } from "sonner";

function StatusBadge({ status }: { status: string }) {
  const styles = {
    pending: "bg-[var(--color-status-pending)]/10 text-[var(--color-status-pending)] border-[var(--color-status-pending)]/20",
    approved: "bg-[var(--color-status-approved)]/10 text-[var(--color-status-approved)] border-[var(--color-status-approved)]/20",
    rejected: "bg-[var(--color-status-rejected)]/10 text-[var(--color-status-rejected)] border-[var(--color-status-rejected)]/20",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${styles[status as keyof typeof styles] || "bg-gray-500/10 text-gray-400"}`}>
      {status}
    </span>
  );
}

function ApplicationCard({ app, onRefresh }: { app: AdminApplication, onRefresh: () => void }) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [expandedDesc, setExpandedDesc] = useState(false);
  
  const approveMutation = useApproveApplication();
  const rejectMutation = useRejectApplication();
  const toggleCodeMutation = useToggleDiscountCode();

  const handleApprove = () => {
    approveMutation.mutate({ id: app.id }, {
      onSuccess: (res) => {
        toast.success(`Application approved. Code ${res.discount_code.code} created.`);
        onRefresh();
      },
      onError: (err) => {
        toast.error(err.message || "Failed to approve application");
      }
    });
  };

  const handleReject = () => {
    if (!rejectReason.trim()) return;
    rejectMutation.mutate({ id: app.id, data: { reason: rejectReason } }, {
      onSuccess: () => {
        toast.success("Application rejected.");
        setIsRejecting(false);
        setRejectReason("");
        onRefresh();
      },
      onError: (err) => {
        toast.error(err.message || "Failed to reject application");
      }
    });
  };

  const handleToggleCode = (codeId: number) => {
    toggleCodeMutation.mutate({ id: codeId }, {
      onSuccess: () => {
        toast.success("Code status updated.");
        onRefresh();
      },
      onError: (err) => {
        toast.error(err.message || "Failed to toggle code");
      }
    });
  };

  return (
    <div className="haett-card p-6 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[var(--color-border)] pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-display font-bold text-lg text-white">{app.business_name}</h3>
            <span className="px-2 py-0.5 rounded-md bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] text-xs font-semibold">
              {app.partner_type.replace("_", " ")}
            </span>
            <StatusBadge status={app.status} />
          </div>
          <p className="text-[var(--color-text-secondary)] text-sm">
            {app.applicant.name} &middot; <a href={`mailto:${app.applicant.email}`} className="hover:text-[var(--color-brand-primary)] transition-colors">{app.applicant.email}</a>
          </p>
        </div>
        
        <div className="text-right text-sm text-[var(--color-text-tertiary)] flex flex-col items-start md:items-end">
          <span>Applied: {format(new Date(app.applied_at), "MMM d, yyyy")}</span>
          {app.website && (
            <a href={app.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[var(--color-brand-secondary)] hover:text-[var(--color-brand-primary)] mt-1">
              Website <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-tertiary)] mb-2">Details</h4>
          {app.audience_size ? (
            <p className="text-sm text-[var(--color-text-secondary)] mb-2">Audience Size: <span className="text-white font-medium">{app.audience_size.toLocaleString()}</span></p>
          ) : (
            <p className="text-sm text-[var(--color-text-tertiary)] mb-2">No audience size provided</p>
          )}
          
          {app.description && (
            <div className="text-sm text-[var(--color-text-secondary)]">
              <p className={expandedDesc ? "" : "line-clamp-3"}>{app.description}</p>
              {app.description.length > 150 && (
                <button onClick={() => setExpandedDesc(!expandedDesc)} className="text-[var(--color-brand-primary)] mt-1 text-xs font-medium hover:underline">
                  {expandedDesc ? "Show less" : "Show more"}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Actions or Admin Notes/Codes */}
        <div className="flex flex-col justify-end">
          {app.status === "pending" && (
            <div className="flex flex-col gap-3">
              {isRejecting ? (
                <div className="bg-[var(--color-bg-primary)] p-4 rounded-xl border border-red-500/30 animate-fade-up">
                  <Textarea 
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Enter rejection reason..."
                    className="haett-input mb-3 text-sm min-h-[80px]"
                  />
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={() => setIsRejecting(false)} className="text-[var(--color-text-secondary)] hover:text-white">Cancel</Button>
                    <Button 
                      size="sm" 
                      onClick={handleReject} 
                      disabled={rejectReason.length < 1 || rejectMutation.isPending}
                      className="bg-red-500 hover:bg-red-600 text-white"
                    >
                      {rejectMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
                      Confirm Reject
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3 justify-end mt-auto">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsRejecting(true)}
                    className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                  >
                    Reject ✗
                  </Button>
                  <Button 
                    onClick={handleApprove}
                    disabled={approveMutation.isPending}
                    className="bg-[var(--color-status-approved)] hover:bg-emerald-400 text-white transition-colors"
                  >
                    {approveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Approve ✓
                  </Button>
                </div>
              )}
            </div>
          )}

          {app.status === "rejected" && app.rejection_reason && (
            <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4 mt-auto">
              <span className="block text-xs font-bold uppercase text-red-400 mb-1">Rejection Reason:</span>
              <p className="text-sm text-[var(--color-text-secondary)] italic">"{app.rejection_reason}"</p>
            </div>
          )}

          {app.status === "approved" && app.codes && app.codes.length > 0 && (
            <div className="mt-auto space-y-3">
              <span className="block text-xs font-bold uppercase text-[var(--color-text-tertiary)] mb-2">Discount Codes:</span>
              {app.codes.map(code => (
                <div key={code.id} className="flex items-center justify-between bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg p-3">
                  <div>
                    <code className="font-mono text-sm font-bold text-white mr-2">{code.code}</code>
                    <span className="text-xs text-[var(--color-text-secondary)]">({code.times_used} uses)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium ${code.is_active ? 'text-[var(--color-status-approved)]' : 'text-[var(--color-status-rejected)]'}`}>
                      {code.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <Switch 
                      checked={code.is_active} 
                      onCheckedChange={() => handleToggleCode(code.id)}
                      disabled={toggleCodeMutation.isPending}
                      className="data-[state=checked]:bg-[var(--color-brand-primary)]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminPanel({ me }: { me: MeResponse }) {
  const [activeTab, setActiveTab] = useState<ListAdminApplicationsStatus>("pending");
  const queryClient = useQueryClient();
  
  const { data, isLoading } = useListAdminApplications(
    { status: activeTab },
    { query: { keepPreviousData: true } }
  );

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: getListAdminApplicationsQueryKey() });
  };

  const tabs: { value: ListAdminApplicationsStatus, label: string }[] = [
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
    { value: "all", label: "All" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      
      <header className="bg-[var(--color-bg-elevated)] border-b border-[var(--color-border)] sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h1 className="font-display text-2xl font-bold text-white">Partner Applications</h1>
            {data && (
              <span className="bg-[var(--color-brand-primary)]/20 text-[var(--color-brand-primary)] text-xs font-bold px-2.5 py-1 rounded-full border border-[var(--color-brand-primary)]/30">
                {data.counts.all} Total
              </span>
            )}
          </div>
          <div className="text-sm text-[var(--color-text-tertiary)] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Admin Panel
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8 -mb-[1px] overflow-x-auto no-scrollbar">
            {tabs.map(tab => {
              const isActive = activeTab === tab.value;
              const count = data?.counts[tab.value as keyof typeof data.counts] ?? 0;
              return (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  className={`pb-4 pt-2 text-sm font-medium tracking-wide transition-colors relative whitespace-nowrap ${
                    isActive ? "text-[var(--color-brand-primary)]" : "text-[var(--color-text-secondary)] hover:text-white"
                  }`}
                >
                  {tab.label} <span className={`ml-1.5 text-xs py-0.5 px-2 rounded-full ${isActive ? 'bg-[var(--color-brand-primary)]/20' : 'bg-[var(--color-bg-primary)]'}`}>{count}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--color-brand-primary)] shadow-[0_-2px_10px_rgba(255,107,53,0.5)]"></span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {isLoading && !data ? (
          <div className="space-y-4">
            {[1,2,3].map(i => <div key={i} className="h-48 rounded-xl shimmer-skeleton w-full"></div>)}
          </div>
        ) : data?.applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-up">
            <div className="w-16 h-16 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center mb-4">
              <Inbox className="w-8 h-8 text-[var(--color-text-tertiary)]" />
            </div>
            <h3 className="font-display text-xl font-bold text-white mb-2">No applications found</h3>
            <p className="text-[var(--color-text-secondary)] max-w-sm">
              There are no {activeTab !== "all" ? activeTab : ""} applications at the moment.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {data?.applications.map((app, index) => (
              <div key={app.id} className="animate-fade-up opacity-0" style={{ animationDelay: `${index * 50}ms`, animationFillMode: "forwards" }}>
                <ApplicationCard app={app} onRefresh={refresh} />
              </div>
            ))}
          </div>
        )}
      </main>

    </div>
  );
}
