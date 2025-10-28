import { useState } from 'react';
import toast from 'react-hot-toast';

const AssignmentForm = ({ rooms, students, onSubmit, onCancel }) => {
  const [submitStatus, setSubmitStatus] = useState({ loading: false, error: null, success: false });
  const [formData, setFormData] = useState({
    studentId: '',
    roomId: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: ''
  });

  const availableRooms = rooms.filter(room => room.occupied < room.capacity);
  const unassignedStudents = students.filter(student => !student.currentRoom);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.studentId || !formData.roomId || !formData.startDate || !formData.endDate) {
      toast.error('Please fill in all required fields');
      setSubmitStatus({ loading: false, error: 'Please fill in all required fields', success: false });
      return;
    }

    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      toast.error('End date must be after start date');
      setSubmitStatus({ loading: false, error: 'End date must be after start date', success: false });
      return;
    }
    
    setSubmitStatus({ loading: true, error: null, success: false });
    try {
      await onSubmit({
        studentId: formData.studentId,
        roomId: formData.roomId,
        startDate: formData.startDate,
        endDate: formData.endDate
      });
      toast.success('Check-in request submitted! Waiting for admin approval.');
      setSubmitStatus({ loading: false, error: null, success: true });
      // Reset form
      setFormData({
        studentId: '',
        roomId: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: ''
      });
    } catch (error) {
      toast.error(error.message || 'Failed to submit check-in request');
      setSubmitStatus({ loading: false, error: error.message, success: false });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-4">
        <p className="text-sm text-blue-700">
          Note: Your check-in request will need admin approval before it's finalized.
        </p>
      </div>

      {submitStatus.success && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-600">Check-in request submitted successfully! An admin will review your request.</p>
        </div>
      )}
      
      {submitStatus.error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{submitStatus.error}</p>
        </div>
      )}

      <div>
        <label htmlFor="studentId" className="block text-sm font-medium text-gray-700">
          Student
        </label>
        <select
          name="studentId"
          id="studentId"
          required
          value={formData.studentId}
          onChange={handleChange}
          disabled={submitStatus.loading}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        >
          <option value="">Select Student</option>
          {unassignedStudents.map(student => (
            <option key={student._id} value={student._id}>
              {student.name} ({student.studentId})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="roomId" className="block text-sm font-medium text-gray-700">
          Room
        </label>
        <select
          name="roomId"
          id="roomId"
          required
          value={formData.roomId}
          onChange={handleChange}
          disabled={submitStatus.loading}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        >
          <option value="">Select Room</option>
          {availableRooms.map(room => (
            <option key={room._id} value={room._id}>
              Room {room.number} - {room.type} ({room.occupied}/{room.capacity})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
          Start Date
        </label>
        <input
          type="date"
          name="startDate"
          id="startDate"
          required
          value={formData.startDate}
          onChange={handleChange}
          disabled={submitStatus.loading}
          min={new Date().toISOString().split('T')[0]}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
          End Date
        </label>
        <input
          type="date"
          name="endDate"
          id="endDate"
          required
          value={formData.endDate}
          onChange={handleChange}
          disabled={submitStatus.loading}
          min={formData.startDate}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
        <button
          type="submit"
          disabled={submitStatus.loading}
          className="inline-flex w-full justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:col-start-2 sm:text-sm disabled:opacity-50"
        >
          {submitStatus.loading ? 'Submitting Request...' : 'Submit Check-in Request'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={submitStatus.loading}
          className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:col-start-1 sm:mt-0 sm:text-sm disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default AssignmentForm;