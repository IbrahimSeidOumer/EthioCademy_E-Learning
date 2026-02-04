import React, { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';

const EditUserModal = ({ isOpen, onClose, onEdit, user, darkMode }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    role: 'student',
    phone_number: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        role: user.role || 'student',
        phone_number: user.phone_number || ''
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.first_name || !formData.last_name || !formData.email) {
      alert('Please fill all required fields');
      return;
    }
    
    setLoading(true);
    try {
      await onEdit(user.id, formData);
      onClose();
    } catch (error) {
      console.error('Edit error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !user) return null;

  const cardClass = darkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`${cardClass} p-6 rounded-lg w-96 shadow-lg`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Edit User</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700"><FaTimes /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-3">
          <input 
            type="text" 
            placeholder="First Name" 
            value={formData.first_name} 
            onChange={(e) => setFormData({...formData, first_name: e.target.value})} 
            className="w-full p-2 border rounded text-black"
            required
          />
          <input 
            type="text" 
            placeholder="Last Name" 
            value={formData.last_name} 
            onChange={(e) => setFormData({...formData, last_name: e.target.value})} 
            className="w-full p-2 border rounded text-black"
            required
          />
          <input 
            type="email" 
            placeholder="Email" 
            value={formData.email} 
            onChange={(e) => setFormData({...formData, email: e.target.value})} 
            className="w-full p-2 border rounded text-black"
            required
          />
          <input 
            type="tel" 
            placeholder="Phone Number" 
            value={formData.phone_number} 
            onChange={(e) => setFormData({...formData, phone_number: e.target.value})} 
            className="w-full p-2 border rounded text-black"
          />
          <select 
            value={formData.role} 
            onChange={(e) => setFormData({...formData, role: e.target.value})} 
            className="w-full p-2 border rounded text-black"
          >
            <option value="student">Student</option>
            <option value="tutor">Tutor</option>
            <option value="admin">Admin</option>
          </select>
          
          <div className="flex gap-2">
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Saving...' : 'Update'}
            </button>
            <button 
              type="button"
              onClick={onClose} 
              className="flex-1 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserModal;
