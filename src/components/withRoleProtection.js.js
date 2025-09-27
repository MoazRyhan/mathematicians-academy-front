// import React from 'react';
// import { Navigate } from 'react-router-dom';

// const withRoleProtection = (AllowedComponent, allowedRoles = []) => {
//   return (props) => {
//     const token = localStorage.getItem('token');
//     const role = localStorage.getItem('role');

//     if (!token || !allowedRoles.includes(role)) {
//       return <Navigate to="/login" replace />;
//     }

//     return <AllowedComponent {...props} />;
//   };
// };

// export default withRoleProtection;
