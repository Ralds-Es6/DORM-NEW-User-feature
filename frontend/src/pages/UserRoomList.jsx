import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getRooms } from '../api/roomService';
import { createAssignment, getAssignments } from '../api/assignmentService';
import toast from 'react-hot-toast';

const UserRoomList = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('available');
  const [searchTerm, setSearchTerm] = useState('');
  const [pendingRequest, setPendingRequest] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchRooms();
    checkPendingRequests();
  }, []);

  const checkPendingRequests = async () => {
    try {
      const assignments = await getAssignments();
      const pending = assignments.find(
        a => a.requestedBy?._id === user._id && ['pending', 'approved'].includes(a.status)
      );
      setPendingRequest(pending);
    } catch (err) {
      console.error('Failed to check pending requests:', err);
    }
  };

  // Poll for updates every 30 seconds to check for admin decisions
  useEffect(() => {
    const interval = setInterval(() => {
      checkPendingRequests();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchRooms = async () => {
    try {
      const data = await getRooms();
      setRooms(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch rooms');
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (roomId) => {
    try {
      if (pendingRequest) {
        toast.error('You already have a pending or approved check-in request');
        return;
      }

      const startDate = new Date().toISOString().split('T')[0];
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 4); // Default to 4 months duration
      
      const response = await createAssignment({
        roomId,
        startDate,
        endDate: endDate.toISOString().split('T')[0]
      });

      setPendingRequest(response);
      toast.success('Check-in request submitted successfully! Waiting for admin approval.');
      fetchRooms();
    } catch (err) {
      toast.error(err.message || 'Failed to submit check-in request');
    }
  };

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.number.toString().includes(searchTerm) ||
      room.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.floor.toString().includes(searchTerm);
    
    const isAvailable = room.occupied < room.capacity && room.status === 'available';
    
    if (filter === 'available') {
      return matchesSearch && isAvailable;
    }
    return matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full">
      {pendingRequest && (
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                {pendingRequest.status === 'pending' ? 'Pending Check-in Request' : 'Check-in Request Approved'}
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>You have a {pendingRequest.status} check-in request for Room {pendingRequest.room?.number}.</p>
                <p className="mt-1">
                  Requested Period: {new Date(pendingRequest.startDate).toLocaleDateString()} - {new Date(pendingRequest.endDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
        <p className="text-sm text-blue-700">
          Note: When you request to check in to a room, an admin will need to approve your request before the check-in is finalized.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-400 text-red-700">
          <p className="font-medium">Error: {error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex items-center flex-1 min-w-0">
            <div className="relative flex-1 min-w-0">
              <input
                type="text"
                placeholder="Search rooms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Room Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Floor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Capacity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRooms.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                    No rooms found matching your criteria
                  </td>
                </tr>
              ) : (
                filteredRooms.map((room) => (
                  <tr key={room._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {room.number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {room.floor}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {room.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {room.occupied}/{room.capacity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${room.status === 'available' ? 'bg-green-100 text-green-800' :
                          room.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'}`}>
                        {room.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {room.status === 'available' && room.occupied < room.capacity ? (
                        <button
                          onClick={() => handleCheckIn(room._id)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Check In
                        </button>
                      ) : (
                        <span className="text-gray-400">Not Available</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserRoomList;