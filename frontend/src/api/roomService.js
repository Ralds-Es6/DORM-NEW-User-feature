import api from './apiConfig';

const getRooms = async () => {
  const response = await api.get('/rooms');
  return response.data;
};

const getRoomById = async (id) => {
  const response = await api.get(`/rooms/${id}`);
  return response.data;
};

const createRoom = async (roomData) => {
  const response = await api.post('/rooms', roomData);
  return response.data;
};

const updateRoom = async (id, roomData) => {
  const response = await api.put(`/rooms/${id}`, roomData);
  return response.data;
};

const deleteRoom = async (id) => {
  const response = await api.delete(`/rooms/${id}`);
  return response.data;
};

export {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom
};