import { useState } from "react";
import {
  useListAdminApplications,
  useApproveApplication,
  useRejectApplication,
  useToggleDiscountCode,
  AdminApplication,
  AdminApplicationsResponse,
  MeResponse,
  getListAdminApplicationsQueryKey,
} from "@workspace/api-client-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Loader2,
  ExternalLink,
  LayoutDashboard,
  FileText,
  Users,
  Tag,
  CheckCircle2,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import NavBar from "@/components/NavBar";

// ─── Shared helpers ──────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    approved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    rejected: "bg-red-500/10 text-red-400 border-red-500/20",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${styles[status] ?? "bg-gray-500/10 text-gray-400 border-gray-500/20"}`}>
      {status}
    </span>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: number | string; sub?: string; color: string }) {
  return (
    <div className="haett-card p-6">
      <p className="text-xs font-bold uppercase tracking-widest text-[var(--color-text-tertiary)] mb-3">{label}</p>
      <p className={`font-display text-3xl font-extrabold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-[var(--color-text-tertiary)] mt-1">{sub}</p>}
    </div>
  );
}

// ─── ApplicationCard (used in Applications & Partners tabs) ──────────────────

function ApplicationCard({
  app,
  onRefresh,
  compact = false,
}: {
  app: AdminApplication;
  onRefresh: () => void;
  compact?: boolean;
}) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [expanded, setExpanded] = useState(false);

  const approveMutation = useApproveApplication();
  const rejectMutation = useRejectApplication();
  const toggleCodeMutation = useToggleDiscountCode();

  const handleApprove = () => {
    approveMutation.mutate(
      { id: app.id },
      {
        onSuccess: (res) => {
          toast.success(`Approved! Code ${res.discount_code.code} created.`);
          onRefresh();
        },
        onError: (err) => toast.error(err.message || "Failed to approve"),
      }
    );
  };

  const handleReject = () => {
    if (!rejectReason.trim()) return;
    rejectMutation.mutate(
      { id: app.id, data: { reason: rejectReason } },
      {
        onSuccess: () => {
          toast.success("Application rejected.");
          setIsRejecting(false);
          setRejectReason("");
          onRefresh();
        },
        onError: (err) => toast.error(err.message || "Failed to reject"),
      }
    );
  };

  const handleToggle = (codeId: number) => {
    toggleCodeMutation.mutate(
      { id: codeId },
      {
        onSuccess: () => { toast.success("Code updated."); onRefresh(); },
        onError: (err) => toast.error(err.message || "Failed to toggle"),
      }
    );
  };

  return (
    <div className="haett-card p-5 flex flex-col gap-4">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display font-bold text-base text-white">{app.business_name}</h3>
          <span className="px-2 py-0.5 rounded-md bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] text-xs font-semibold">
            {app.partner_type}
          </span>
          <StatusBadge status={app.status} />
        </div>
        <div className="flex items-center gap-3 text-xs text-[var(--color-text-tertiary)]">
          <span>{format(new Date(app.applied_at), "MMM d, yyyy")}</span>
          {app.website && (
            <a href={app.website} target="_blank" rel="noreferrer"
              className="flex items-center gap-1 text-[var(--color-brand-secondary)] hover:text-[var(--color-brand-primary)] transition-colors">
              <ExternalLink className="w-3 h-3" /> Site
            </a>
          )}
        </div>
      </div>

      {/* Applicant */}
      <p className="text-sm text-[var(--color-text-secondary)]">
        <span className="text-white font-medium">{app.applicant.name}</span>
        {" · "}
        <a href={`mailto:${app.applicant.email}`}
          className="hover:text-[var(--color-brand-primary)] transition-colors">{app.applicant.email}</a>
        {app.audience_size ? <span className="ml-3 text-[var(--color-text-tertiary)]">Audience: {app.audience_size.toLocaleString()}</span> : null}
      </p>

      {/* Description toggle */}
      {!compact && app.description && (
        <div>
          <p className={`text-sm text-[var(--color-text-secondary)] ${expanded ? "" : "line-clamp-2"}`}>
            {app.description}
          </p>
          {app.description.length > 100 && (
            <button onClick={() => setExpanded(v => !v)}
              className="flex items-center gap-1 text-xs text-[var(--color-brand-primary)] mt-1 hover:underline">
              {expanded ? <><ChevronUp className="w-3 h-3" /> Less</> : <><ChevronDown className="w-3 h-3" /> More</>}
            </button>
          )}
        </div>
      )}

      {/* Rejection reason */}
      {app.status === "rejected" && app.rejection_reason && (
        <div className="bg-red-500/5 border border-red-500/15 rounded-xl p-3">
          <span className="text-xs font-bold uppercase text-red-400">Rejection reason: </span>
          <span className="text-sm text-[var(--color-text-secondary)] italic">"{app.rejection_reason}"</span>
        </div>
      )}

      {/* Discount codes */}
      {app.status === "approved" && app.codes && app.codes.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-tertiary)]">Discount Codes</p>
          {app.codes.map(code => (
            <div key={code.id} className="flex items-center justify-between bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg px-4 py-2.5">
              <div className="flex items-center gap-3">
                <code className="font-mono text-sm font-bold text-white">{code.code}</code>
                <span className="text-xs text-[var(--color-text-secondary)]">{code.discount_value}% off</span>
                <span className="text-xs text-[var(--color-text-tertiary)]">{code.times_used} uses</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium ${code.is_active ? "text-emerald-400" : "text-red-400"}`}>
                  {code.is_active ? "Active" : "Inactive"}
                </span>
                <Switch
                  checked={code.is_active}
                  onCheckedChange={() => handleToggle(code.id)}
                  disabled={toggleCodeMutation.isPending}
                  className="data-[state=checked]:bg-[var(--color-brand-primary)]"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pending actions */}
      {app.status === "pending" && (
        <div className="border-t border-[var(--color-border)] pt-4">
          {isRejecting ? (
            <div className="bg-[var(--color-bg-primary)] p-4 rounded-xl border border-red-500/30 animate-fade-up space-y-3">
              <Textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Enter rejection reason…"
                className="haett-input text-sm min-h-[80px]"
              />
              <div className="flex gap-2 justify-end">
                <button onClick={() => setIsRejecting(false)}
                  className="px-4 py-2 rounded-lg text-sm text-[var(--color-text-secondary)] hover:text-white transition-colors">
                  Cancel
                </button>
                <button onClick={handleReject}
                  disabled={rejectReason.length < 1 || rejectMutation.isPending}
                  className="px-4 py-2 rounded-lg text-sm font-bold bg-red-500 hover:bg-red-600 text-white disabled:opacity-50 flex items-center gap-2 transition-colors">
                  {rejectMutation.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
                  Confirm Reject
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-3 justify-end">
              <button onClick={() => setIsRejecting(true)}
                className="px-5 py-2 rounded-lg text-sm font-bold border border-red-500/40 text-red-400 hover:bg-red-500/10 transition-colors">
                Reject
              </button>
              <button onClick={handleApprove} disabled={approveMutation.isPending}
                className="px-5 py-2 rounded-lg text-sm font-bold bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-50 flex items-center gap-2 transition-colors">
                {approveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                Approve
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Overview Dashboard ───────────────────────────────────────────────────────

function OverviewDashboard({ data }: { data: AdminApplicationsResponse }) {
  if (!data) return null;

  const allCodes = data.applications.flatMap(a => a.codes ?? []);
  const activeCodes = allCodes.filter(c => c.is_active).length;
  const totalUses = allCodes.reduce((s, c) => s + c.times_used, 0);
  const totalDiscount = allCodes.reduce((s, c) => s + (c.total_discount_given ?? 0), 0);
  const approvedPartners = data.applications.filter(a => a.status === "approved");

  const recentApps = [...data.applications]
    .sort((a, b) => new Date(b.applied_at).getTime() - new Date(a.applied_at).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Applications" value={data.counts.all} sub="all time" color="text-white" />
        <StatCard label="Pending Review" value={data.counts.pending} sub="need action" color="text-amber-400" />
        <StatCard label="Approved Partners" value={data.counts.approved} sub="active partners" color="text-emerald-400" />
        <StatCard label="Rejected" value={data.counts.rejected} sub="declined" color="text-red-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <StatCard label="Active Discount Codes" value={activeCodes} sub={`of ${allCodes.length} total`} color="text-[var(--color-brand-primary)]" />
        <StatCard label="Total Code Uses" value={totalUses} sub="across all codes" color="text-blue-400" />
        <StatCard label="Total Discount Given" value={`€${totalDiscount.toFixed(2)}`} sub="cumulative value" color="text-purple-400" />
      </div>

      {/* Recent applications */}
      <div>
        <h3 className="font-display font-bold text-sm uppercase tracking-widest text-[var(--color-text-tertiary)] mb-4">
          Recent Applications
        </h3>
        <div className="haett-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                {["Business", "Applicant", "Type", "Status", "Date"].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-bold uppercase tracking-wider text-[var(--color-text-tertiary)]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentApps.map((app, i) => (
                <tr key={app.id} className={`border-b border-[var(--color-border)] hover:bg-[var(--color-bg-elevated)] transition-colors ${i === recentApps.length - 1 ? "border-0" : ""}`}>
                  <td className="px-5 py-3 font-medium text-white">{app.business_name}</td>
                  <td className="px-5 py-3 text-[var(--color-text-secondary)]">{app.applicant.name}</td>
                  <td className="px-5 py-3 text-[var(--color-text-secondary)]">{app.partner_type}</td>
                  <td className="px-5 py-3"><StatusBadge status={app.status} /></td>
                  <td className="px-5 py-3 text-[var(--color-text-tertiary)]">{format(new Date(app.applied_at), "MMM d, yyyy")}</td>
                </tr>
              ))}
              {recentApps.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-[var(--color-text-tertiary)]">No applications yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top performing codes */}
      {approvedPartners.length > 0 && (
        <div>
          <h3 className="font-display font-bold text-sm uppercase tracking-widest text-[var(--color-text-tertiary)] mb-4">
            Top Performing Codes
          </h3>
          <div className="haett-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)]">
                  {["Code", "Partner", "Discount", "Uses", "Total Discount", "Status"].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-bold uppercase tracking-wider text-[var(--color-text-tertiary)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allCodes
                  .sort((a, b) => b.times_used - a.times_used)
                  .slice(0, 5)
                  .map((code, i) => {
                    const owner = data.applications.find(a => a.codes?.some(c => c.id === code.id));
                    return (
                      <tr key={code.id} className={`border-b border-[var(--color-border)] hover:bg-[var(--color-bg-elevated)] transition-colors ${i === 4 ? "border-0" : ""}`}>
                        <td className="px-5 py-3 font-mono font-bold text-white">{code.code}</td>
                        <td className="px-5 py-3 text-[var(--color-text-secondary)]">{owner?.applicant.name ?? "—"}</td>
                        <td className="px-5 py-3 text-[var(--color-brand-primary)]">{code.discount_value}%</td>
                        <td className="px-5 py-3 text-[var(--color-text-secondary)]">{code.times_used}</td>
                        <td className="px-5 py-3 text-[var(--color-text-secondary)]">€{(code.total_discount_given ?? 0).toFixed(2)}</td>
                        <td className="px-5 py-3">
                          <span className={`text-xs font-bold ${code.is_active ? "text-emerald-400" : "text-red-400"}`}>
                            {code.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Applications Dashboard ──────────────────────────────────────────────────

function ApplicationsDashboard({
  data,
  onRefresh,
}: {
  data: AdminApplicationsResponse;
  onRefresh: () => void;
}) {
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");

  if (!data) return null;

  const filtered = data.applications.filter(a => filter === "all" || a.status === filter);
  const counts = data.counts;

  const tabs: { value: typeof filter; label: string; count: number; color: string }[] = [
    { value: "pending", label: "Pending", count: counts.pending, color: "text-amber-400" },
    { value: "approved", label: "Approved", count: counts.approved, color: "text-emerald-400" },
    { value: "rejected", label: "Rejected", count: counts.rejected, color: "text-red-400" },
    { value: "all", label: "All", count: counts.all, color: "text-white" },
  ];

  return (
    <div className="space-y-6">
      {/* Sub-filter tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {tabs.map(tab => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all border ${
              filter === tab.value
                ? "border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)]/10 text-[var(--color-brand-primary)]"
                : "border-white/10 text-[var(--color-text-secondary)] hover:border-white/20 hover:text-white"
            }`}
          >
            {tab.label}
            <span className={`text-xs font-bold ${filter === tab.value ? "text-[var(--color-brand-primary)]" : tab.color}`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Applications list */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-center">
          <div className="w-14 h-14 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center mb-4">
            <FileText className="w-7 h-7 text-[var(--color-text-tertiary)]" />
          </div>
          <p className="font-display text-lg font-bold text-white">No {filter !== "all" ? filter : ""} applications</p>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">Nothing here right now.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app, i) => (
            <div key={app.id} className="animate-fade-up opacity-0" style={{ animationDelay: `${i * 40}ms`, animationFillMode: "forwards" }}>
              <ApplicationCard app={app} onRefresh={onRefresh} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Partners Dashboard ───────────────────────────────────────────────────────

function PartnersDashboard({
  data,
  onRefresh,
}: {
  data: AdminApplicationsResponse;
  onRefresh: () => void;
}) {
  if (!data) return null;
  const partners = data.applications.filter(a => a.status === "approved");

  if (partners.length === 0) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <div className="w-14 h-14 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center mb-4">
          <Users className="w-7 h-7 text-[var(--color-text-tertiary)]" />
        </div>
        <p className="font-display text-lg font-bold text-white">No approved partners yet</p>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">Approve applications to see partners here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {partners.map((app, i) => (
        <div key={app.id} className="animate-fade-up opacity-0" style={{ animationDelay: `${i * 40}ms`, animationFillMode: "forwards" }}>
          <ApplicationCard app={app} onRefresh={onRefresh} compact />
        </div>
      ))}
    </div>
  );
}

// ─── Codes Dashboard ──────────────────────────────────────────────────────────

function CodesDashboard({
  data,
  onRefresh,
}: {
  data: AdminApplicationsResponse;
  onRefresh: () => void;
}) {
  const toggleCodeMutation = useToggleDiscountCode();
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");

  if (!data) return null;

  type RawCode = NonNullable<AdminApplicationsResponse["applications"][0]["codes"]>[0];
  type CodeWithOwner = RawCode & { partnerName: string; businessName: string };
  const allCodes: CodeWithOwner[] = data.applications.flatMap(a =>
    (a.codes ?? []).map(c => ({ ...c, partnerName: a.applicant.name, businessName: a.business_name }))
  );

  const filtered = allCodes.filter(c =>
    filter === "all" ? true : filter === "active" ? c.is_active : !c.is_active
  );

  const handleToggle = (codeId: number) => {
    toggleCodeMutation.mutate(
      { id: codeId },
      {
        onSuccess: () => { toast.success("Code status updated."); onRefresh(); },
        onError: (err) => toast.error(err.message || "Failed to toggle code"),
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Summary row */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total Codes" value={allCodes.length} color="text-white" />
        <StatCard label="Active" value={allCodes.filter(c => c.is_active).length} color="text-emerald-400" />
        <StatCard label="Inactive" value={allCodes.filter(c => !c.is_active).length} color="text-red-400" />
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        {(["all", "active", "inactive"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border capitalize ${
              filter === f
                ? "border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)]/10 text-[var(--color-brand-primary)]"
                : "border-white/10 text-[var(--color-text-secondary)] hover:border-white/20 hover:text-white"
            }`}>
            {f}
          </button>
        ))}
      </div>

      {/* Codes table */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-center">
          <div className="w-14 h-14 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center mb-4">
            <Tag className="w-7 h-7 text-[var(--color-text-tertiary)]" />
          </div>
          <p className="font-display text-lg font-bold text-white">No codes found</p>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">Codes are created when applications are approved.</p>
        </div>
      ) : (
        <div className="haett-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                {["Code", "Partner", "Business", "Discount", "Uses", "Total Saved", "Status", "Toggle"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--color-text-tertiary)] whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((code, i) => (
                <tr key={code.id} className={`border-b border-[var(--color-border)] hover:bg-[var(--color-bg-elevated)] transition-colors ${i === filtered.length - 1 ? "border-0" : ""}`}>
                  <td className="px-4 py-3">
                    <code className="font-mono font-bold text-white text-sm">{code.code}</code>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">{code.partnerName}</td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">{code.businessName}</td>
                  <td className="px-4 py-3 text-[var(--color-brand-primary)] font-bold">{code.discount_value}%</td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">{code.times_used}</td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">€{(code.total_discount_given ?? 0).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-bold ${code.is_active ? "text-emerald-400" : "text-red-400"}`}>
                      {code.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Switch
                      checked={code.is_active}
                      onCheckedChange={() => handleToggle(code.id)}
                      disabled={toggleCodeMutation.isPending}
                      className="data-[state=checked]:bg-[var(--color-brand-primary)]"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Main AdminPanel ──────────────────────────────────────────────────────────

type AdminSection = "overview" | "applications" | "partners" | "codes";

const NAV_ITEMS: { value: AdminSection; label: string; icon: React.ElementType }[] = [
  { value: "overview", label: "Overview", icon: LayoutDashboard },
  { value: "applications", label: "Applications", icon: FileText },
  { value: "partners", label: "Partners", icon: Users },
  { value: "codes", label: "Codes", icon: Tag },
];

export default function AdminPanel({ me }: { me: MeResponse }) {
  const [section, setSection] = useState<AdminSection>("applications");
  const queryClient = useQueryClient();

  const { data, isLoading, isError, refetch, isFetching } = useListAdminApplications(
    { status: "all" },
    { query: { queryKey: getListAdminApplicationsQueryKey({ status: "all" }), refetchInterval: 30000, refetchOnWindowFocus: true } }
  );

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: getListAdminApplicationsQueryKey({ status: "all" }) });
  };

  const pendingCount = data?.counts.pending ?? 0;

  const sectionTitles: Record<AdminSection, string> = {
    overview: "Dashboard Overview",
    applications: "Application Management",
    partners: "Approved Partners",
    codes: "Discount Codes",
  };

  const sectionDescriptions: Record<AdminSection, string> = {
    overview: "Platform stats and recent activity at a glance.",
    applications: "Review, approve, and reject partner applications.",
    partners: "All approved partners and their discount codes.",
    codes: "All discount codes across every partner — toggle active/inactive.",
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)]">
      <NavBar userName={me.name} isAdmin />

      {/* ── Top section nav ───────────────────────────────────── */}
      <div className="bg-[var(--color-bg-elevated)] border-b border-[var(--color-border)] sticky top-[57px] z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isActive = section === item.value;
            return (
              <button
                key={item.value}
                onClick={() => setSection(item.value)}
                className={`relative flex items-center gap-2 px-5 py-4 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "text-[var(--color-brand-primary)]"
                    : "text-[var(--color-text-secondary)] hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
                {item.value === "applications" && pendingCount > 0 && (
                  <span className="ml-0.5 bg-amber-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {pendingCount > 9 ? "9+" : pendingCount}
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--color-brand-primary)] shadow-[0_-2px_10px_rgba(255,107,53,0.5)]" />
                )}
              </button>
            );
          })}

          {/* Refresh button */}
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="ml-auto flex items-center gap-1.5 text-xs text-[var(--color-text-tertiary)] hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* ── Pending alert banner ───────────────────────────────── */}
      {pendingCount > 0 && section !== "applications" && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-5">
          <button
            onClick={() => setSection("applications")}
            className="w-full flex items-center gap-3 bg-amber-500/10 border border-amber-500/30 rounded-xl px-5 py-3.5 hover:bg-amber-500/15 transition-colors text-left"
          >
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-sm text-amber-300 font-medium">
              {pendingCount} application{pendingCount > 1 ? "s" : ""} waiting for review
            </span>
            <span className="ml-auto text-xs text-amber-500 font-medium">Review now →</span>
          </button>
        </div>
      )}

      {/* ── Page title bar ────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-1">
          {section === "overview" && <TrendingUp className="w-5 h-5 text-[var(--color-brand-primary)]" />}
          {section === "applications" && <CheckCircle2 className="w-5 h-5 text-[var(--color-brand-primary)]" />}
          {section === "partners" && <Users className="w-5 h-5 text-[var(--color-brand-primary)]" />}
          {section === "codes" && <Tag className="w-5 h-5 text-[var(--color-brand-primary)]" />}
          <h1 className="font-display text-xl font-bold text-white">{sectionTitles[section]}</h1>
        </div>
        <p className="text-sm text-[var(--color-text-secondary)]">{sectionDescriptions[section]}</p>
      </div>

      {/* ── Content ───────────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        {/* Loading skeleton */}
        {isLoading && !data && (
          <div className="space-y-4 pt-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 rounded-2xl shimmer-skeleton w-full" />
            ))}
          </div>
        )}

        {/* Error state */}
        {isError && !data && (
          <div className="flex flex-col items-center py-20 text-center">
            <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
              <AlertCircle className="w-7 h-7 text-red-400" />
            </div>
            <p className="font-display text-lg font-bold text-white mb-2">Failed to load data</p>
            <p className="text-sm text-[var(--color-text-secondary)] mb-6">
              Could not connect to the server. Please check your connection and try again.
            </p>
            <button
              onClick={() => refetch()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-accent)] text-white font-bold text-sm transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        )}

        {/* Dashboards */}
        {!isLoading && data && (
          <>
            {section === "overview" && <OverviewDashboard data={data} />}
            {section === "applications" && <ApplicationsDashboard data={data} onRefresh={refresh} />}
            {section === "partners" && <PartnersDashboard data={data} onRefresh={refresh} />}
            {section === "codes" && <CodesDashboard data={data} onRefresh={refresh} />}
          </>
        )}
      </main>
    </div>
  );
}
