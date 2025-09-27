import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar'; // Sidebar component

const Layout = () => {
  const [userRole, setUserRole] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if there's a token in localStorage
    const token = localStorage.getItem('token');
    
    if (!token) {
      // Redirect to login if no token
      navigate('/');
    } else {
      // Decode the token to get the role
      const decodedToken = decodeJWT(token);
      setUserRole(decodedToken.role);
    }
  }, [navigate]);

  // Decode JWT (similar to the previous method)
  const decodeJWT = (token) => {
    const payload = token.split('.')[1];
    const decodedPayload = atob(payload);
    return JSON.parse(decodedPayload);
  };

  return (
    <div className="flex">
      {/* Pass userRole as a prop to the Sidebar */}
      <Sidebar userRole={userRole} />
      <div className="flex-grow p-4">
        {/* This will render the child components from the router */}
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;
