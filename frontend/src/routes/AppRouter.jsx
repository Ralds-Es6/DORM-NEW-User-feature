import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PrivateRoute from "./PrivateRoute";

import Dashboard from "../pages/Dashboard";
import Login from "../pages/Login";
import Register from "../pages/Register";
import RoomList from "../pages/RoomList";
import StudentList from "../pages/StudentList";
import RoomAssignment from "../pages/RoomAssignment";

const AppRouter = () => {
  const { user } = useAuth();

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

      {/* Private / protected routes */}
      <Route path="/" element={<PrivateRoute />}>
        {/* Dashboard can now be accessed by both / and /dashboard */}
        <Route index element={<Dashboard />} /> {/* matches / */}
        <Route path="dashboard" element={<Dashboard />} /> {/* matches /dashboard */}
        <Route path="rooms" element={<RoomList />} />
        <Route path="students" element={<StudentList />} />
        <Route path="assignments" element={<RoomAssignment />} />
      </Route>

      {/* Catch-all route: redirect unknown URLs to /dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
};

export default AppRouter;
