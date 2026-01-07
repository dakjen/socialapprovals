
"use client";

import React from 'react';
import { useCurrentUser } from '../../contexts/CurrentUserContext'; // Import context

const PortalPage = () => {
  const { user, loading } = useCurrentUser(); // Use the context

  const handleRequestAccess = () => {
    // In a real application, this would call an API to request access
    alert('Request for access sent! (This is a placeholder)');
    console.log('User requested access:', user?.id);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#000000]">Welcome to the Portal</h1>
      <p className="text-[#000000]">This is the main content area.</p>

      {!loading && user?.role === 'user' && ( // Conditionally render button for 'user' role
        <div className="mt-8 p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-md">
          <p className="mb-4">You currently have basic user access. Request higher privileges to unlock more features.</p>
          <button
            onClick={handleRequestAccess}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Request Higher Access
          </button>
        </div>
      )}
    </div>
  );
};

export default PortalPage;
