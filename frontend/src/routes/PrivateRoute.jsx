import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = () => {
  const { user } = useAuth();
  return (
    <div className="text-gray-800">
      {user ? <Outlet /> : <Navigate to="/login" />}
    </div>
  );
};

export default PrivateRoute;