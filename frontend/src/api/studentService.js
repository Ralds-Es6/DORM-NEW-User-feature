import api from './apiConfig';

const getStudents = async () => {
  const response = await api.get('/students');
  return response.data;
};

const getStudentById = async (id) => {
  const response = await api.get(`/students/${id}`);
  return response.data;
};

const getStudentByUserId = async (userId) => {
  const response = await api.get(`/students/user/${userId}`);
  return response.data;
};

const createStudent = async (studentData) => {
  const response = await api.post('/students', studentData);
  return response.data;
};

const updateStudent = async (id, studentData) => {
  const response = await api.put(`/students/${id}`, studentData);
  return response.data;
};

const deleteStudent = async (id) => {
  const response = await api.delete(`/students/${id}`);
  return response.data;
};

export {
  getStudents,
  getStudentById,
  getStudentByUserId,
  createStudent,
  updateStudent,
  deleteStudent
};