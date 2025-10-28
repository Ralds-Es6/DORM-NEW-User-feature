import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getRooms } from '../api/roomService';
import { getAssignments } from '../api/assignmentService';

const UserDashboard = () => {
  const [stats, setStats] = useState({
    availableRooms: 0,
    myCurrentRoom: null,
  });
  const [pendingRequest, setPendingRequest] = useState(null);
  const [checkInHistory, setCheckInHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [rooms, assignments] = await Promise.all([
        getRooms(),
        getAssignments()
      ]);

      // Filter assignments using user._id instead of studentId
      const pending = assignments.find(
        a => a.requestedBy === user._id && a.status === 'pending'
      );
      const history = assignments.filter(
        a => a.requestedBy === user._id && ['approved', 'completed', 'active'].includes(a.status)
      );
      setPendingRequest(pending);
      setCheckInHistory(history);

      const availableRooms = rooms.filter(room => room.status === 'available');
      
      setStats({
        availableRooms: availableRooms.length,
        myCurrentRoom: rooms.find(room => 
          assignments.some(a => 
            a.room._id === room._id && 
            a.requestedBy === user._id && 
            a.status === 'active'
          )
        )
      });
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full">
      {error && (
        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-400 text-red-700">
          <p className="font-medium">Error: {error}</p>
        </div>
      )}

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Welcome Back!</h1>

      {/* Pending Check-in Request Alert */}
      {pendingRequest && (
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Pending Check-in Request</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>You have a pending check-in request for Room {pendingRequest.room.number}. Waiting for admin approval.</p>
                <p className="mt-1">
                  Requested Period: {new Date(pendingRequest.startDate).toLocaleDateString()} - {new Date(pendingRequest.endDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Current Room Status */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900">My Room</h3>
          {stats.myCurrentRoom ? (
            <>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                Room {stats.myCurrentRoom.number}
              </p>
              <p className="text-sm text-gray-500">
                {stats.myCurrentRoom.type} - Floor {stats.myCurrentRoom.floor}
              </p>
            </>
          ) : (
            <p className="mt-2 text-gray-600">No room currently assigned</p>
          )}
        </div>

        {/* Available Rooms */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900">Available Rooms</h3>
          <p className="mt-2 text-3xl font-bold text-blue-600">{stats.availableRooms}</p>
          <p className="text-sm text-gray-500">Ready for booking</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={() => window.location.href = '/rooms'}
            className="btn-primary"
          >
            Browse Available Rooms
          </button>
          <button 
            onClick={() => window.location.href = '/profile'}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            View My Profile
          </button>
        </div>
      </div>
      
      {/* Check-in History */}
      <div className="bg-white rounded-lg shadow mt-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Check-in History</h3>
        </div>
        <div className="p-6">
          {checkInHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-in Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-out Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {checkInHistory.map((assignment) => (
                    <tr key={assignment._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900">Room {assignment.room.number}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900">
                          {new Date(assignment.startDate).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900">
                          {new Date(assignment.endDate).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          {assignment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No check-in history available</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;