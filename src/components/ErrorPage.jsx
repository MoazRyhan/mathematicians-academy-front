// ErrorPage.js
import React from 'react';

const ErrorPage = () => {
  return (
    <div className="min-h-screen bg-[#f5f5f5] p-8 flex justify-center items-center">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center">
        <h1 className="text-3xl font-bold text-[#337ab7] mb-4">🚫 Access Denied</h1>
        <p className="text-lg text-[#555]">
          You do not have permission to access this page.
        </p>
      </div>
    </div>
  );
};

export default ErrorPage;
