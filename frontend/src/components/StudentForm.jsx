import { useState, useEffect } from 'react';
import useFormValidation from '../hooks/useFormValidation';
import toast from 'react-hot-toast';

const StudentForm = ({ student, onSubmit, onCancel }) => {
  const [submitStatus, setSubmitStatus] = useState({ loading: false });

  const validationRules = {
    name: {
      required: true,
      minLength: 2,
      pattern: /^[a-zA-Z\s'-]*$/,
      message: 'Name must contain only letters, spaces, hyphens, and apostrophes'
    },
    studentId: {
      required: true,
      pattern: /^[A-Z0-9]*$/,
      message: 'Student ID must contain only uppercase letters and numbers',
      minLength: 5,
      maxLength: 10
    },
    email: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Please enter a valid email address'
    },
    contactNumber: {
      required: true,
      pattern: /^[0-9+]*$/,
      message: 'Please enter a valid phone number'
    },
    course: {
      required: true,
      minLength: 2
    },
    year: {
      required: true,
      pattern: /^[1-6]$/,
      message: 'Year must be between 1 and 6'
    }
  };

  const initialValues = {
    name: student?.name || '',
    studentId: student?.studentId || '',
    email: student?.email || '',
    contactNumber: student?.contactNumber || '',
    course: student?.course || '',
    year: student?.year || '',
    specialNeeds: student?.specialNeeds || ''
  };

  const { values, errors, touched, handleChange, handleBlur, validate, setValues } =
    useFormValidation(initialValues, validationRules);

  useEffect(() => {
    if (student) setValues(initialValues);
  }, [student, setValues]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ✅ Step 1: Validate fields before submitting
    if (!validate()) {
      toast.error('Please fill in all required fields correctly', { id: 'student-toast' });
      return;
    }

    // ✅ Step 2: Prevent multiple submissions
    if (submitStatus.loading) return;

    setSubmitStatus({ loading: true });

    try {
      // ✅ Step 3: Submit student data
      await onSubmit(values);

      // ✅ Step 4: Show success notification with a single message based on operation type
    } catch (error) {
      // ✅ Step 5: Show error notification
      toast.error(error.message || 'Failed to save student', { id: 'student-toast' });
    } finally {
      // ✅ Step 6: Reset loading status
      setSubmitStatus({ loading: false });
    }
  };

  const handleRestrictedChange = (e, regex) => {
    const { value } = e.target;
    if (regex.test(value) || value === '') handleChange(e);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <InputField
        label="Full Name"
        name="name"
        value={values.name}
        onChange={(e) => handleRestrictedChange(e, /^[a-zA-Z\s'-]*$/)}
        onBlur={handleBlur}
        error={touched.name && errors.name}
      />

      <InputField
        label="Student ID"
        name="studentId"
        value={values.studentId}
        onChange={(e) => handleRestrictedChange(e, /^[A-Z0-9]*$/)}
        onBlur={handleBlur}
        error={touched.studentId && errors.studentId}
      />

      <InputField
        label="Email"
        name="email"
        type="email"
        value={values.email}
        onChange={handleChange}
        onBlur={handleBlur}
        error={touched.email && errors.email}
      />

      <InputField
        label="Phone Number"
        name="contactNumber"
        value={values.contactNumber}
        onChange={(e) => handleRestrictedChange(e, /^[0-9+]*$/)}
        onBlur={handleBlur}
        error={touched.contactNumber && errors.contactNumber}
      />

      <InputField
        label="Course"
        name="course"
        value={values.course}
        onChange={handleChange}
        onBlur={handleBlur}
        error={touched.course && errors.course}
      />

      <SelectField
        label="Year"
        name="year"
        value={values.year}
        onChange={handleChange}
        onBlur={handleBlur}
        options={[1, 2, 3, 4, 5, 6].map(y => ({ value: y, label: `Year ${y}` }))}
        error={touched.year && errors.year}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Special Needs/Requirements
        </label>
        <textarea
          name="specialNeeds"
          value={values.specialNeeds}
          onChange={handleChange}
          onBlur={handleBlur}
          rows="3"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          placeholder="Enter any special requirements or medical conditions..."
        />
      </div>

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
          {submitStatus.loading ? 'Saving...' : student ? 'Update Student' : 'Register Student'}
        </button>
      </div>
    </form>
  );
};

export default StudentForm;

// ------------------ Reusable Components ------------------
const InputField = ({ label, name, type = 'text', value, onChange, onBlur, error }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      className={`mt-1 block w-full rounded-md shadow-sm ${
        error
          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
          : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
      }`}
    />
    {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
  </div>
);

const SelectField = ({ label, name, value, onChange, onBlur, options, error }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700">{label}</label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      className={`mt-1 block w-full rounded-md shadow-sm ${
        error
          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
          : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
      }`}
    >
      <option value="">Select {label}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
    {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
  </div>
);
