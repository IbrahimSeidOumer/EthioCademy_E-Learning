import React, { useState } from 'react';
import { FaTimes } from 'react-icons/fa';

const AddUserModal = ({ isOpen, onClose, onAdd, darkMode, loading }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    role: 'student',
    username: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.first_name || !formData.last_name || !formData.email || !formData.password) {
      alert('Please fill all required fields');
      return;
    }
    
    // Generate username from email if not provided
    const submitData = {
      ...formData,
      username: formData.username || formData.email.split('@')[0]
    };
    
    await onAdd(submitData);
    if (!loading) {
      setFormData({ first_name: '', last_name: '', email: '', password: '', role: 'student', username: '' });
    }
  };

  if (!isOpen) return null;

  const cardClass = darkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`${cardClass} p-6 rounded-lg w-96 shadow-lg`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Add New User</h3>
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
          disabled={loading}
        />
        <input 
          type="text" 
          placeholder="Last Name" 
          value={formData.last_name} 
          onChange={(e) => setFormData({...formData, last_name: e.target.value})} 
          className="w-full p-2 border rounded text-black"
          required
          disabled={loading}
        />
        <input 
          type="email" 
          placeholder="Email" 
          value={formData.email} 
          onChange={(e) => setFormData({...formData, email: e.target.value})} 
          className="w-full p-2 border rounded text-black"
          required
          disabled={loading}
        />
        <input 
          type="text" 
          placeholder="Username (optional)" 
          value={formData.username} 
          onChange={(e) => setFormData({...formData, username: e.target.value})} 
          className="w-full p-2 border rounded text-black"
          disabled={loading}
        />
        <input 
          type="password" 
          placeholder="Password" 
          value={formData.password} 
          onChange={(e) => setFormData({...formData, password: e.target.value})} 
          className="w-full p-2 border rounded text-black"
          required
          disabled={loading}
          minLength="6"
        />
        <select 
          value={formData.role} 
          onChange={(e) => setFormData({...formData, role: e.target.value})} 
          className="w-full p-2 border rounded text-black"
          disabled={loading}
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
            {loading ? 'Creating...' : 'Create User'}
          </button>
          <button 
            type="button"
            onClick={onClose} 
            disabled={loading}
            className="flex-1 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 disabled:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </form>
      </div>
    </div>
  );
};

export default AddUserModal;
