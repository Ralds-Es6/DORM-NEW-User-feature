import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getRooms } from '../api/roomService';
import { getAssignments } from '../api/assignmentService';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalRooms: 0,
    availableRooms: 0,
    occupancyRate: 0,
    pendingAssignments: 0,
    activeAssignments: 0,
    checkInHistory: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

      const availableRooms = rooms.filter(room => room.status === 'available');
      const pendingAssignments = assignments.filter(a => a.status === 'pending');
      const activeAssignments = assignments.filter(a => a.status === 'active');
      
      // Get all check-in history, sorted by date
      const checkInHistory = assignments
        .filter(a => ['approved', 'completed', 'active'].includes(a.status))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      const totalCapacity = rooms.reduce((sum, room) => sum + room.capacity, 0);
      const totalOccupied = activeAssignments.length;

      setStats({
        totalRooms: rooms.length,
        availableRooms: availableRooms.length,
        occupancyRate: totalCapacity ? Math.round((totalOccupied / totalCapacity) * 100) : 0,
        pendingAssignments: pendingAssignments.length,
        activeAssignments: activeAssignments.length,
        checkInHistory
      });
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard data');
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

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {/* Occupancy Stats */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Occupancy Rate</h3>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
              ${stats.occupancyRate > 90 ? 'bg-red-100 text-red-800' :
                stats.occupancyRate > 70 ? 'bg-yellow-100 text-yellow-800' :
                'bg-green-100 text-green-800'}`}>
              {stats.occupancyRate}%
            </span>
          </div>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {stats.activeAssignments}/{stats.totalRooms}
          </p>
          <p className="text-sm text-gray-500">Rooms occupied</p>
        </div>

        {/* Active Assignments */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900">Current Occupants</h3>
          <p className="mt-2 text-3xl font-bold text-gray-900">{stats.activeAssignments}</p>
          <p className="text-sm text-gray-500">Active check-ins</p>
        </div>

        {/* Available Rooms */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900">Available Rooms</h3>
          <p className="mt-2 text-3xl font-bold text-blue-600">{stats.availableRooms}</p>
          <p className="text-sm text-gray-500">Ready for assignment</p>
        </div>

        {/* Pending Assignments */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900">Pending</h3>
          <p className="mt-2 text-3xl font-bold text-yellow-600">{stats.pendingAssignments}</p>
          <p className="text-sm text-gray-500">Requests to review</p>
        </div>
      </div>

      {/* Check-in History */}
      <div className="bg-white rounded-lg shadow mt-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Check-in History</h3>
        </div>
        <div className="p-6">
          {stats.checkInHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-in Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-out Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stats.checkInHistory.map((assignment) => (
                    <tr key={assignment._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900">{assignment.requestedBy?.name || 'Unknown'}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900">Room {assignment.room?.number}</span>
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
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                          ${assignment.status === 'active' ? 'bg-green-100 text-green-800' :
                            assignment.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                            'bg-blue-100 text-blue-800'}`}>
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

export default Dashboard;