import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PrivateRoute from "./PrivateRoute";

// Admin Pages
import Dashboard from "../pages/Dashboard";
import RoomList from "../pages/RoomList";
import CheckInHistory from "../pages/CheckInHistory";
import RoomAssignment from "../pages/RoomAssignment";
import AdminRegistration from "../pages/AdminRegistration";
import PendingCheckins from "../pages/PendingCheckins";
import UserManagement from "../pages/UserManagement";

// User Pages
import UserDashboard from "../pages/UserDashboard";
import UserRoomList from "../pages/UserRoomList";
import UserProfile from "../pages/UserProfile";

// Auth Pages
import Login from "../pages/Login";
import Register from "../pages/Register";

const AppRouter = () => {
  const { user } = useAuth();
  const isAdmin = user?.isAdmin;

  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={!user ? <Login /> : <Navigate to="/dashboard" />}
      />
      <Route
        path="/register"
        element={!user ? <Register /> : <Navigate to="/dashboard" />}
      />
      <Route
        path="/admin-setup"
        element={!user ? <AdminRegistration /> : <Navigate to="/dashboard" />}
      />

      {/* Private routes */}
      <Route path="/" element={<PrivateRoute />}>
        {/* Redirect root to dashboard */}
        <Route 
          index 
          element={<Navigate to="/dashboard" replace />} 
        />

        {/* Dashboard route - conditionally render admin or user dashboard */}
        <Route
          path="dashboard"
          element={isAdmin ? <Dashboard /> : <UserDashboard />}
        />

        {/* Admin-only routes */}
        {isAdmin && (
          <>
            <Route path="rooms/manage" element={<RoomList />} />
            <Route path="checkin-history" element={<CheckInHistory />} />
            <Route path="assignments" element={<RoomAssignment />} />
            <Route path="pending-checkins" element={<PendingCheckins />} />
            <Route path="user-management" element={<UserManagement />} />
          </>
        )}

        {/* User routes */}
        {!isAdmin && (
          <>
            <Route path="rooms" element={<UserRoomList />} />
            <Route path="profile" element={<UserProfile />} />
          </>
        )}

        {/* Catch-all route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
};

export default AppRouter;
