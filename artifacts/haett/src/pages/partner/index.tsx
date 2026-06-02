import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import VisitorLanding from "./views/VisitorLanding";
import ApplicationForm from "./views/ApplicationForm";
import PendingStatus from "./views/PendingStatus";
import RejectionView from "./views/RejectionView";
import PartnerDashboard from "./views/PartnerDashboard";
import AdminPanel from "./views/AdminPanel";

export default function PartnerPage() {
  const { data: me, isLoading, error } = useGetMe({
    query: {
      queryKey: getGetMeQueryKey(),
      retry: false,
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="shimmer-skeleton w-full h-full min-h-[500px] rounded-2xl" />
      </div>
    );
  }

  // View 1: Visitor Landing (401 / no token / error)
  if (error || !me) {
    return <VisitorLanding />;
  }

  // View 6: Admin Panel
  if (me.role === "admin") {
    return <AdminPanel me={me} />;
  }

  // For users, check application status
  const application = me.application;

  // View 2: Application Form (null application or user wants to reapply after rejection)
  if (!application) {
    return <ApplicationForm />;
  }

  // View 3: Pending Status
  if (application.status === "pending") {
    return <PendingStatus application={application} />;
  }

  // View 4: Rejection View
  if (application.status === "rejected") {
    return <RejectionView application={application} />;
  }

  // View 5: Partner Dashboard
  if (application.status === "approved") {
    return <PartnerDashboard me={me} />;
  }

  return null;
}
