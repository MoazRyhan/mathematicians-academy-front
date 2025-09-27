<button
  className="mt-4 text-red-300 hover:text-white"
  onClick={() => {
    // Remove the token and role from localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('role');  // Remove the role from localStorage
    navigate('/');  // Redirect the user to the login page
  }}
>
  Logout
</button>
