import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

// Layouts
import ClientLayout from "./layouts/ClientLayout";
import ExpertLayout from "./layouts/ExpertLayout";

// Pages
import LoginPage from "./pages/LoginPage";
import ExpertListing from "./pages/client/ExpertListing";
import ExpertDetails from "./pages/client/ExpertDetails";
import ConfirmBooking from "./pages/client/ConfirmBooking";
import BookingConfirmed from "./pages/client/BookingConfirmed";
import MyBookings from "./pages/client/MyBookings";
import ExpertDashboard from "./pages/expert/Dashboard";
import SessionManagement from "./pages/expert/SessionManagement";
import Notifications from "./pages/expert/Notifications";

// Route guards
function RequireAuth({ children, role }) {
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  console.log(
    "RequireAuth rendering, isAuthenticated:",
    isAuthenticated,
    "user:",
    user,
    "required role:",
    role,
  );
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && user?.role !== role) {
    return <Navigate to={user?.role === "expert" ? "/expert" : "/"} replace />;
  }
  return children;
}

function ClientRoute({ children }) {
  return (
    <RequireAuth role="client">
      <ClientLayout>{children}</ClientLayout>
    </RequireAuth>
  );
}

function ExpertRoute({ children }) {
  return (
    <RequireAuth role="expert">
      <ExpertLayout>{children}</ExpertLayout>
    </RequireAuth>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ClientLayout>
              <ExpertListing />
            </ClientLayout>
          }
        />
        <Route
          path="/expert-profile/:id"
          element={
            <ClientLayout>
              <ExpertDetails />
            </ClientLayout>
          }
        />
        <Route
          path="/confirm-booking"
          element={
            <ClientRoute>
              <ConfirmBooking />
            </ClientRoute>
          }
        />
        <Route
          path="/booking-confirmed"
          element={
            <ClientRoute>
              <BookingConfirmed />
            </ClientRoute>
          }
        />
        <Route
          path="/bookings"
          element={
            <ClientRoute>
              <MyBookings />
            </ClientRoute>
          }
        />

        {/* Expert Portal */}
        <Route
          path="/expert"
          element={
            <ExpertRoute>
              <ExpertDashboard />
            </ExpertRoute>
          }
        />
        <Route
          path="/expert/sessions"
          element={
            <ExpertRoute>
              <SessionManagement />
            </ExpertRoute>
          }
        />
        <Route
          path="/expert/notifications"
          element={
            <ExpertRoute>
              <Notifications />
            </ExpertRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
