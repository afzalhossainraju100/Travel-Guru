import { lazy, Suspense } from "react";
import { useAuth } from "../../context/AuthContext";
import { PageLoader } from "../../components/ui/Feedback";

const TravelerOverview = lazy(() => import("./TravelerOverview"));
const AdminOverview = lazy(() => import("./admin/AdminOverview"));

/** /dashboard — the overview depends on the signed-in user's role. */
export default function DashboardHome() {
  const { isAdmin } = useAuth();
  return <Suspense fallback={<PageLoader />}>{isAdmin ? <AdminOverview /> : <TravelerOverview />}</Suspense>;
}
