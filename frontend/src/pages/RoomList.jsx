import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getRooms, createRoom, updateRoom, deleteRoom } from '../api/roomService';
import Modal from '../components/Modal';
import RoomForm from '../components/RoomForm';
import toast from 'react-hot-toast';

const RoomList = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const data = await getRooms();
      setRooms(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (roomData) => {
    try {
      const newRoom = await createRoom(roomData);
      setRooms([...rooms, newRoom]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create room');
    }
  };

  const handleUpdateRoom = async (id, roomData) => {
    try {
      const updatedRoom = await updateRoom(id, roomData);
      setRooms(rooms.map(room => room._id === id ? updatedRoom : room));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update room');
    }
  };

  const handleDeleteRoom = async (id) => {
    if (!window.confirm('Are you sure you want to delete this room?')) {
      return;
    }
    
    try {
      await deleteRoom(id);
      setRooms(rooms.filter(room => room._id !== id));
      toast.success('Room deleted successfully');
      setError(null); // Clear any existing errors
    } catch (err) {
      toast.error(err.message || 'Failed to delete room');
      setError(err.message || 'Failed to delete room');
      // Keep the rooms list as is since deletion failed
    }
  };

  const handleOpenModal = (room = null) => {
    setSelectedRoom(room);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedRoom(null);
    setIsModalOpen(false);
  };

  const handleSubmitRoom = async (roomData) => {
    try {
      if (selectedRoom) {
        const updatedRoom = await updateRoom(selectedRoom._id, roomData);
        setRooms(prevRooms => prevRooms.map(room => 
          room._id === selectedRoom._id ? updatedRoom : room
        ));
        toast.success('Room updated successfully');
      } else {
        const newRoom = await createRoom({
          number: roomData.number,
          floor: roomData.floor,
          capacity: parseInt(roomData.capacity),
          type: roomData.type,
          status: roomData.status || 'available'
        });
        
        // Add the new room to the state
        setRooms(prevRooms => [...prevRooms, newRoom]);
        toast.success('Room created successfully');
      }
      
      // Only close modal and clear error if successful
      handleCloseModal();
      setError(null);
      return true;
    } catch (error) {
      toast.error(error.message || 'Failed to save room');
      console.error('Error saving room:', error);
      setError(error.message || 'Failed to save room');
      return false;
    }
  };

  const filteredRooms = rooms.filter(room => {
    const matchesFilter = filter === 'all' || room.status === filter;
    const matchesSearch = room.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         room.type.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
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
          <h1 className="text-2xl font-bold text-gray-900">Room Management</h1>
          <p className="mt-1 text-sm text-gray-600">
            Total Rooms: {rooms.length} | Available: {rooms.filter(r => r.status === 'available').length}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search rooms..."
              className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="absolute left-3 top-2.5 text-gray-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="btn-primary"
          >
            Add New Room
          </button>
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
              All Rooms
            </button>
            <button 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${filter === 'available' ? 'bg-green-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
              onClick={() => setFilter('available')}
            >
              Available
            </button>
            <button 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${filter === 'occupied' ? 'bg-red-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
              onClick={() => setFilter('occupied')}
            >
              Occupied
            </button>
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
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredRooms.length === 0 ? (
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
                      <div className="flex items-center">
                        <span className="font-medium">{room.occupied}</span>
                        <span className="mx-1">/</span>
                        <span>{room.capacity}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${room.status === 'available' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {room.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => handleOpenModal(room)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDeleteRoom(room._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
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
        title={selectedRoom ? 'Edit Room' : 'Add New Room'}
      >
        <RoomForm
          room={selectedRoom}
          onSubmit={handleSubmitRoom}
          onCancel={handleCloseModal}
        />
      </Modal>
    </div>
  );
};

export default RoomList;