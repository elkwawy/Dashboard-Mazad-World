import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { ConfigProvider } from "antd";
import Login from "@/modules/auth/Login";
import ForgotPassword from "@/modules/auth/ForgotPassword";
import ResetPassword from "@/modules/auth/ResetPassword";
import DashboardLayout from "./layouts/DashboardLayout/DashboardLayout";
import Dashboard from "./modules/dashboard/Dashboard";
import MyProfile from "./modules/profile/MyProfile";
import Users from "./modules/users/Users";
import Categories from "./modules/categories/Categories";
import Sellers from "@/modules/sellers/Sellers";
import Bids from "@/modules/bids/Bids";
import Products from "./modules/products/Products";
import Orders from "./modules/orders/Orders";
import SellerAccounts from "./modules/sellerAccounts/SellerAccounts";
import FraudFlags from "./modules/fraudFlags/FraudFlags";
import Settings from "./modules/settings/Settings";
import Clients from "./modules/clients/Clients";
import HeroSection from "./modules/heroSection/HeroSection";
import { path } from "@/constant/paths";
import "./App.css";
import PublicRoutes from "@/modules/auth/PublicRoutes";
import ProtectedRoutes from "@/modules/auth/ProtectedRoutes";
import { useContext, useEffect } from "react";
import Cookies from "js-cookie";
import NotFound from "./modules/NotFound";
import LatestNews from "./modules/latestNews/LatestNews";
import Faqs from "./modules/faqs/Faqs";
import Auctions from "./modules/auctions/Auctions";
import ContactUS from "./modules/contactUS/ContactUS";
import { UserContext } from "@/context/UserContext";

// Public auth pages (no token needed). Module scope, not rebuilt on
// every render — the auth-guard effect below depends on it
// (QA mandate 2026-11-30, L2: exhaustive-deps warning).
const publicPaths = [
  `/${path.main}/authentication`,
  `/${path.main}/forgot-password`,
  `/${path.main}/reset-password`,
];

// Only super_admin may open the wrapped route; anyone else is sent
// back to the dashboard. The role is read from UserContext, falling
// back to the user cookie — on a fresh page load the context is still
// empty on the first render while the cookie is already there.
function SuperAdminRoute({ children }) {
  const { user } = useContext(UserContext);
  let role = user?.role;
  if (!role) {
    try {
      role = JSON.parse(Cookies.get(path.user) || "null")?.role;
    } catch {
      role = undefined;
    }
  }
  if (role !== "super_admin") {
    return <Navigate to={`/${path.main}/dashboard`} replace />;
  }
  return children;
}

function App() {
  const token = Cookies.get(path.token);
  const isAuthenticated = Boolean(token);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Logged-out visitors may still open the public auth pages
    // (login / forgot / reset password); everywhere else needs a token.
    if (
      !token &&
      !publicPaths.some((p) => location.pathname.startsWith(p))
    ) {
      navigate(`/${path.main}/authentication`, { replace: true });
    }
  }, [navigate, token, location.pathname]);

  useEffect(() => {
    if (location.pathname === "/") {
      navigate(`/${path.main}/dashboard`, { replace: true });
    }
  }, [location.pathname, navigate]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#1677ff",
        },
      }}
    >
      <Routes>
        {/* Public Routes */}
        <Route
          path={`/${path.main}/authentication`}
          element={
            <PublicRoutes isAuthenticated={isAuthenticated}>
              <Login />
            </PublicRoutes>
          }
        ></Route>
        <Route
          path={`/${path.main}/forgot-password`}
          element={
            <PublicRoutes isAuthenticated={isAuthenticated}>
              <ForgotPassword />
            </PublicRoutes>
          }
        ></Route>
        <Route
          path={`/${path.main}/reset-password`}
          element={
            <PublicRoutes isAuthenticated={isAuthenticated}>
              <ResetPassword />
            </PublicRoutes>
          }
        ></Route>
        {/* Redirect `/main` to `/main/dashboard` automatically */}
        <Route
          path={`/${path.main}`}
          element={<Navigate to={`/${path.main}/dashboard`} replace />}
        />
        {/* Protected Routes */}
        <Route
          path={`/${path.main}`}
          element={
            <ProtectedRoutes isAuthenticated={isAuthenticated}>
              <DashboardLayout />
            </ProtectedRoutes>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          {/* Round 2, Fix 3: every signed-in admin (not only
              super_admin) can edit their own profile here. */}
          <Route path="profile" element={<MyProfile />} />
          <Route
            path="users"
            element={
              <SuperAdminRoute>
                <Users />
              </SuperAdminRoute>
            }
          />
          <Route path="clients" element={<Clients />} />
          <Route path="categories" element={<Categories />} />
          <Route path="sellers" element={<Sellers />} />
          <Route path="sellerAccounts" element={<SellerAccounts />} />
          <Route path="faqs" element={<Faqs />} />
          <Route path="auctions" element={<Auctions />} />
          <Route path="bids" element={<Bids />} />
          <Route path="orders" element={<Orders />} />
          <Route path="fraudFlags" element={<FraudFlags />} />
          <Route path="products" element={<Products />} />
          <Route path="heroSection" element={<HeroSection />} />
          <Route
            path="settings"
            element={
              <SuperAdminRoute>
                <Settings />
              </SuperAdminRoute>
            }
          />
          <Route path="contactUs" element={<ContactUS />} />
          <Route path="latestNews" element={<LatestNews />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </ConfigProvider>
  );
}

export default App;
