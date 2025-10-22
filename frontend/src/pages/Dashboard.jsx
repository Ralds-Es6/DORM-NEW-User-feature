import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getRooms } from '../api/roomService';
import { getStudents } from '../api/studentService';
import { getAssignments } from '../api/assignmentService';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalRooms: 0,
    availableRooms: 0,
    occupancyRate: 0,
    totalStudents: 0,
    assignedStudents: 0,
    pendingAssignments: 0,
    recentAssignments: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [rooms, students, assignments] = await Promise.all([
        getRooms(),
        getStudents(),
        getAssignments()
      ]);

      const availableRooms = rooms.filter(room => room.occupied < room.capacity);
      const assignedStudents = students.filter(student => student.currentRoom);
      const pendingAssignments = assignments.filter(a => a.status === 'pending');
      const recentAssignments = assignments
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      const totalCapacity = rooms.reduce((sum, room) => sum + room.capacity, 0);
      const totalOccupied = rooms.reduce((sum, room) => sum + room.occupied, 0);

      setStats({
        totalRooms: rooms.length,
        availableRooms: availableRooms.length,
        occupancyRate: totalCapacity ? Math.round((totalOccupied / totalCapacity) * 100) : 0,
        totalStudents: students.length,
        assignedStudents: assignedStudents.length,
        pendingAssignments: pendingAssignments.length,
        recentAssignments,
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
            {stats.totalRooms - stats.availableRooms}/{stats.totalRooms}
          </p>
          <p className="text-sm text-gray-500">Rooms occupied</p>
        </div>

        {/* Student Stats */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900">Occupants</h3>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {stats.assignedStudents}/{stats.totalStudents}
          </p>
          <p className="text-sm text-gray-500">Students assigned</p>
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
          <p className="text-sm text-gray-500">Assignments to review</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Assignments</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {stats.recentAssignments.map((assignment) => (
            <div key={assignment._id} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {assignment.student?.name} → Room {assignment.room?.number}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(assignment.startDate).toLocaleDateString()} - {new Date(assignment.endDate).toLocaleDateString()}
                  </p>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                  ${assignment.status === 'active' ? 'bg-green-100 text-green-800' :
                    assignment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'}`}>
                  {assignment.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;