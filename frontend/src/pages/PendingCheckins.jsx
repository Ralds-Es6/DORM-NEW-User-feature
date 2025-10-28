import { useState, useEffect } from 'react';
import { getPendingAssignments, updateAssignment } from '../api/assignmentService';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const PendingCheckins = () => {
  const [pendingAssignments, setPendingAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  const fetchPendingAssignments = async () => {
    try {
      const data = await getPendingAssignments();
      setPendingAssignments(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch pending check-ins');
      toast.error('Failed to fetch pending check-ins');
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (assignmentId, approved) => {
    try {
      const status = approved ? 'approved' : 'rejected';
      const notes = approved 
        ? 'Your check-in request has been approved. Please proceed to the room.'
        : 'Your check-in request has been rejected. Please contact admin for more information.';

      await updateAssignment(assignmentId, { status, notes });
      toast.success(`Check-in request ${status} successfully`);
      // Refresh the list after approval/rejection
      fetchPendingAssignments();
    } catch (err) {
      setError(err.message || 'Failed to update check-in status');
      toast.error('Failed to update check-in status');
    }
  };

  useEffect(() => {
    fetchPendingAssignments();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6">Pending Check-in Requests</h1>
      
      {error && (
        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-400 text-red-700">
          <p className="font-medium">{error}</p>
        </div>
      )}
      
      {pendingAssignments.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <p className="text-gray-500">No pending check-in requests</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {pendingAssignments.map((assignment) => (
            <div key={assignment._id} className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <h3 className="font-medium text-lg">
                    Request from: {assignment.requestedBy?.name}
                  </h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>
                      <span className="font-medium">Email:</span> {assignment.requestedBy?.email}
                    </p>
                    <p>
                      <span className="font-medium">Room:</span> {assignment.room?.number} ({assignment.room?.type})
                    </p>
                    <p>
                      <span className="font-medium">Floor:</span> {assignment.room?.floor}
                    </p>
                    <p>
                      <span className="font-medium">Request Date:</span> {new Date(assignment.createdAt).toLocaleString()}
                    </p>
                    <p>
                      <span className="font-medium">Check-in Period:</span>{' '}
                      {new Date(assignment.startDate).toLocaleDateString()} - {new Date(assignment.endDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleApproval(assignment._id, true)}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleApproval(assignment._id, false)}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PendingCheckins;