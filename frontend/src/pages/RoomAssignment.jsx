import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAssignments, createAssignment, updateAssignment } from '../api/assignmentService';
import { getRooms } from '../api/roomService';
import { getStudents } from '../api/studentService';
import Modal from '../components/Modal';
import AssignmentForm from '../components/AssignmentForm';
import toast from 'react-hot-toast';

const RoomAssignment = () => {
  const [assignments, setAssignments] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  // Add focus effect to refresh data
  useEffect(() => {
    const handleFocus = () => {
      fetchData();
    };

    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null); // Reset error state before fetching
      const [assignmentsData, roomsData, studentsData] = await Promise.all([
        getAssignments(),
        getRooms(),
        getStudents()
      ]);
      setAssignments(assignmentsData);
      setRooms(roomsData);
      setStudents(studentsData);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message || 'Failed to fetch data');
      toast.error(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleCreateAssignment = async (assignmentData) => {
    try {
      const newAssignment = await createAssignment(assignmentData);
      setAssignments([...assignments, newAssignment]);
      handleCloseModal();
      await fetchData(); // Refresh all data to get updated room occupancy
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create assignment');
      setError(err.response?.data?.message || 'Failed to create assignment');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const updatedAssignment = await updateAssignment(id, { status });
      setAssignments(assignments.map(assignment => 
        assignment._id === id ? updatedAssignment : assignment
      ));
      toast.success(`Assignment ${status === 'active' ? 'approved' : 
        status === 'completed' ? 'completed' : 'cancelled'} successfully`);
      await fetchData(); // Refresh all data to get updated room occupancy
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update assignment');
      setError(err.response?.data?.message || 'Failed to update assignment');
    }
  };

  const getAvailableRooms = () => {
    return rooms.filter(room => room.occupied < room.capacity);
  };

  const getUnassignedStudents = () => {
    // Update the logic to check for students without active or pending assignments
    const assignedStudentIds = assignments
      .filter(a => ['active', 'pending'].includes(a.status))
      .map(a => a.student?._id);
    return students.filter(student => !assignedStudentIds.includes(student._id));
  };

  const filteredAssignments = assignments.filter(assignment => {
    return filter === 'all' || assignment.status === filter;
  });

  return (
    <div className="h-full">
      {error && (
        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-400 text-red-700">
          <p className="font-medium">Error: {error}</p>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Room Assignments</h1>
          <p className="mt-1 text-sm text-gray-600">
            Active Assignments: {assignments.filter(a => a.status === 'active').length}
          </p>
        </div>
        <button 
          onClick={handleOpenModal}
          className="btn-primary"
          disabled={getAvailableRooms().length === 0 || getUnassignedStudents().length === 0}
        >
          New Assignment
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Available Rooms</h3>
          <p className="text-3xl font-bold text-blue-600">
            {getAvailableRooms().length}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Out of {rooms.length} total rooms
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Unassigned Students</h3>
          <p className="text-3xl font-bold text-purple-600">
            {getUnassignedStudents().length}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Out of {students.length} total students
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Pending Assignments</h3>
          <p className="text-3xl font-bold text-yellow-600">
            {assignments.filter(a => a.status === 'pending').length}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Require attention
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden flex-1">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex flex-wrap gap-2">
            <button 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
              onClick={() => setFilter('all')}
            >
              All Assignments
            </button>
            <button 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${filter === 'pending' ? 'bg-yellow-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
              onClick={() => setFilter('pending')}
            >
              Pending
            </button>
            <button 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${filter === 'active' ? 'bg-green-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
              onClick={() => setFilter('active')}
            >
              Active
            </button>
            <button 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${filter === 'completed' ? 'bg-gray-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
              onClick={() => setFilter('completed')}
            >
              Completed
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Room
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Start Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  End Date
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
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredAssignments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                    No assignments found
                  </td>
                </tr>
              ) : (
                filteredAssignments.map((assignment) => (
                  <tr key={assignment._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-600">
                              {assignment.student?.name?.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {assignment.student?.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {assignment.student?.studentId}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">Room {assignment.room?.number}</div>
                      <div className="text-sm text-gray-500">Floor {assignment.room?.floor}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(assignment.startDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(assignment.endDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${
                          assignment.status === 'active' ? 'bg-green-100 text-green-800' :
                          assignment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          assignment.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                        {assignment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-3">
                        {assignment.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(assignment._id, 'active')}
                              className="text-green-600 hover:text-green-900"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(assignment._id, 'cancelled')}
                              className="text-red-600 hover:text-red-900"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {assignment.status === 'active' && (
                          <button
                            onClick={() => handleUpdateStatus(assignment._id, 'completed')}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Create New Room Assignment"
      >
        <AssignmentForm
          rooms={getAvailableRooms()}
          students={getUnassignedStudents()}
          onSubmit={handleCreateAssignment}
          onCancel={handleCloseModal}
        />
      </Modal>
    </div>
  );
};

export default RoomAssignment;