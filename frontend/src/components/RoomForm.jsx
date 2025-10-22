import { useState, useEffect } from 'react';
import useFormValidation from '../hooks/useFormValidation';
import toast from 'react-hot-toast';

const RoomForm = ({ room, onSubmit, onCancel }) => {
  const [submitStatus, setSubmitStatus] = useState({ loading: false, error: null, success: false });

  const validationRules = {
    roomNumber: {
      required: true,
      pattern: /^[A-Z0-9-]+$/,
      message: 'Room number must contain only uppercase letters, numbers, and hyphens'
    },
    floor: {
      required: true,
      pattern: /^[0-9]+$/,
      message: 'Floor must be a valid number'
    },
    capacity: {
      required: true,
      pattern: /^[1-6]$/,
      message: 'Capacity must be between 1 and 6'
    },
    type: {
      required: true
    },
    monthlyRate: {
      required: false
    },
    amenities: {
      required: false
    }
  };

  const initialValues = {
    roomNumber: room?.number || '',
    floor: room?.floor || '',
    capacity: room?.capacity || '',
    type: room?.type || '',
    status: room?.status || 'available',
    monthlyRate: room?.monthlyRate || '',
    amenities: room?.amenities || ''
  };

  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    validate,
    setValues
  } = useFormValidation(initialValues, validationRules);

  useEffect(() => {
    if (room) {
      setValues({
        roomNumber: room.number || '',
        floor: room.floor || '',
        capacity: room.capacity || '',
        type: room.type || '',
        status: room.status || 'available',
        monthlyRate: room.monthlyRate || '',
        amenities: room.amenities || ''
      });
    }
  }, [room, setValues]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validate()) {
      setSubmitStatus({ loading: true, error: null, success: false });
      try {
        const roomData = {
          number: values.roomNumber,
          floor: parseInt(values.floor) || 0,
          capacity: parseInt(values.capacity) || 1,
          type: values.type.charAt(0).toUpperCase() + values.type.slice(1),
          status: values.status,
          monthlyRate: parseFloat(values.monthlyRate) || 0,
          amenities: values.amenities
        };

        console.log('Submitting room data:', roomData);

        const success = await onSubmit(roomData);
        if (success) {
          setSubmitStatus({ loading: false, error: null, success: true });
          setTimeout(() => {
            setSubmitStatus(prev => ({ ...prev, success: false }));
          }, 3000);
        }
      } catch (error) {
        console.error('Room submission error:', error);
        toast.error(error.message || 'Failed to save room');
        setSubmitStatus({ loading: false, error: error.message, success: false });
      }
    } else {
      console.log('Validation errors:', errors);
      toast.error('Please fill in all required fields correctly');
      setSubmitStatus({ loading: false, error: 'Please fill in all required fields correctly', success: false });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {submitStatus.success && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-600">Room details saved successfully!</p>
        </div>
      )}

      {submitStatus.error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{submitStatus.error}</p>
        </div>
      )}

      {/* Room Number */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Room Number</label>
        <input
          type="text"
          name="roomNumber"
          value={values.roomNumber}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`mt-1 block w-full rounded-md shadow-sm ${
            touched.roomNumber && errors.roomNumber
              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
          }`}
        />
        {touched.roomNumber && errors.roomNumber && (
          <p className="mt-1 text-sm text-red-600">{errors.roomNumber}</p>
        )}
      </div>

      {/* Floor */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Floor</label>
        <input
          type="number"
          name="floor"
          value={values.floor || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`mt-1 block w-full rounded-md shadow-sm ${
            touched.floor && errors.floor
              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
          }`}
        />
        {touched.floor && errors.floor && (
          <p className="mt-1 text-sm text-red-600">{errors.floor}</p>
        )}
      </div>

      {/* Capacity */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Capacity</label>
        <select
          name="capacity"
          value={values.capacity || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`mt-1 block w-full rounded-md shadow-sm ${
            touched.capacity && errors.capacity
              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
          }`}
        >
          <option value="">Select Capacity</option>
          {[1, 2, 3, 4, 5, 6].map(num => (
            <option key={num} value={num}>{num} Person{num > 1 ? 's' : ''}</option>
          ))}
        </select>
        {touched.capacity && errors.capacity && (
          <p className="mt-1 text-sm text-red-600">{errors.capacity}</p>
        )}
      </div>

      {/* Room Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Room Type</label>
        <select
          name="type"
          value={values.type || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`mt-1 block w-full rounded-md shadow-sm ${
            touched.type && errors.type
              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
          }`}
        >
          <option value="">Select Room Type</option>
          <option value="Standard">Standard</option>
          <option value="Single">Single</option>
          <option value="Double">Double</option>
          <option value="Suite">Suite</option>
        </select>
        {touched.type && errors.type && (
          <p className="mt-1 text-sm text-red-600">{errors.type}</p>
        )}
      </div>

      {/* Monthly Rate */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Monthly Rate</label>
        <input
          type="number"
          name="monthlyRate"
          value={values.monthlyRate || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="0.00"
          step="0.01"
          className={`mt-1 block w-full rounded-md shadow-sm ${
            touched.monthlyRate && errors.monthlyRate
              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
          }`}
        />
        {touched.monthlyRate && errors.monthlyRate && (
          <p className="mt-1 text-sm text-red-600">{errors.monthlyRate}</p>
        )}
      </div>

      {/* Amenities */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Description</label>
        <textarea
          name="amenities"
          value={values.amenities || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          rows="3"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          placeholder="List amenities separated by commas..."
        />
      </div>

      {/* Status */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Status</label>
        <select
          name="status"
          value={values.status || 'available'}
          onChange={handleChange}
          onBlur={handleBlur}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        >
          <option value="available">Available</option>
          <option value="occupied">Occupied</option>
          <option value="maintenance">Under Maintenance</option>
        </select>
      </div>

      {/* Buttons */}
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitStatus.loading}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitStatus.loading}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {submitStatus.loading ? 'Saving...' : room ? 'Update Room' : 'Create Room'}
        </button>
      </div>
    </form>
  );
};

export default RoomForm;
