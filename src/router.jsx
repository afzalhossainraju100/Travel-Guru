import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { RootLayout, MainLayout, DashboardLayout } from "./layouts/Layouts";
import { PrivateRoute, AdminRoute, GuestRoute } from "./routes/guards";
import { PageLoader } from "./components/ui/Feedback";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import DashboardHome from "./pages/dashboard/DashboardHome";

/**
 * Code-split page element. Called once at module load, so each lazy
 * component is created exactly once. Travelers never download admin,
 * chart or payment code they don't use.
 */
const lazyPage = (loader) => {
  const Component = lazy(loader);
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  );
};

const pages = {
  packages: lazyPage(() => import("./pages/Packages")),
  packageDetails: lazyPage(() => import("./pages/PackageDetails")),
  bookPackage: lazyPage(() => import("./pages/BookPackage")),
  customTour: lazyPage(() => import("./pages/CustomTour")),
  blog: lazyPage(() => import("./pages/Blog")),
  credits: lazyPage(() => import("./pages/Credits")),
  login: lazyPage(() => import("./pages/auth/Login")),
  register: lazyPage(() => import("./pages/auth/Register")),
  checkout: lazyPage(() => import("./pages/Checkout")),
  invoice: lazyPage(() => import("./pages/Invoice")),
  myBookings: lazyPage(() => import("./pages/dashboard/MyBookings")),
  bookingDetails: lazyPage(() => import("./pages/dashboard/BookingDetails")),
  wishlist: lazyPage(() => import("./pages/dashboard/Wishlist")),
  profile: lazyPage(() => import("./pages/dashboard/Profile")),
  becomeAdmin: lazyPage(() => import("./pages/dashboard/BecomeAdmin")),
  manageBookings: lazyPage(() => import("./pages/dashboard/admin/ManageBookings")),
  managePackages: lazyPage(() => import("./pages/dashboard/admin/ManagePackages")),
  packageForm: lazyPage(() => import("./pages/dashboard/admin/PackageForm")),
  manageGuides: lazyPage(() => import("./pages/dashboard/admin/ManageGuides")),
  manageBlogs: lazyPage(() => import("./pages/dashboard/admin/ManageBlogs")),
  manageUsers: lazyPage(() => import("./pages/dashboard/admin/ManageUsers")),
  adminRequests: lazyPage(() => import("./pages/dashboard/admin/AdminRequests")),
};

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { index: true, element: <Home /> },
          { path: "packages", element: pages.packages },
          { path: "packages/:id", element: pages.packageDetails },
          { path: "packages/:id/book", element: <PrivateRoute>{pages.bookPackage}</PrivateRoute> },
          { path: "custom-tour", element: <PrivateRoute>{pages.customTour}</PrivateRoute> },
          { path: "blog", element: pages.blog },
          { path: "credits", element: pages.credits },
          { path: "login", element: <GuestRoute>{pages.login}</GuestRoute> },
          { path: "register", element: <GuestRoute>{pages.register}</GuestRoute> },
          { path: "checkout/:id", element: <PrivateRoute>{pages.checkout}</PrivateRoute> },
          { path: "invoice/:id", element: <PrivateRoute>{pages.invoice}</PrivateRoute> },

          // Old URLs from the previous version of the site
          { path: "allPackages", element: <Navigate to="/packages" replace /> },
          { path: "allPackage", element: <Navigate to="/packages" replace /> },
          { path: "profile", element: <Navigate to="/dashboard/profile" replace /> },
          { path: "update-profile", element: <Navigate to="/dashboard/profile" replace /> },
          { path: "booking", element: <Navigate to="/dashboard/bookings" replace /> },
          { path: "payment", element: <Navigate to="/dashboard/bookings" replace /> },

          { path: "*", element: <NotFound /> },
        ],
      },
      {
        path: "dashboard",
        element: <PrivateRoute><DashboardLayout /></PrivateRoute>,
        children: [
          { index: true, element: <DashboardHome /> },
          { path: "bookings", element: pages.myBookings },
          { path: "bookings/:id", element: pages.bookingDetails },
          { path: "wishlist", element: pages.wishlist },
          { path: "profile", element: pages.profile },
          { path: "become-admin", element: pages.becomeAdmin },
          {
            path: "admin",
            element: <AdminRoute><Outlet /></AdminRoute>,
            children: [
              { index: true, element: <Navigate to="/dashboard" replace /> },
              { path: "bookings", element: pages.manageBookings },
              { path: "packages", element: pages.managePackages },
              { path: "packages/new", element: pages.packageForm },
              { path: "packages/:id/edit", element: pages.packageForm },
              { path: "guides", element: pages.manageGuides },
              { path: "blogs", element: pages.manageBlogs },
              { path: "users", element: pages.manageUsers },
              { path: "admin-requests", element: pages.adminRequests },
            ],
          },
          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
]);
