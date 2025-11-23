import React from 'react';

const Admin = () => {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="bg-black p-8 rounded-lg shadow-lg w-full max-w-md">
        {/* Admin form content will go here */}
        <h2 className="text-white text-2xl font-bold mb-4">Admin Form</h2>
        <p className="text-gray-300 mb-4">This is a placeholder for your admin form.</p>
        <input type="text" placeholder="Input field" className="w-full p-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>
    </div>
  );
};

export default Admin;
