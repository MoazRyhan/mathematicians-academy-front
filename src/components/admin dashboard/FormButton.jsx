const FormButton = ({ children, ...props }) => (
  <button
    {...props}
    className="bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2 px-4 w-full mt-2 transition-colors duration-300"
  >
    {children}
  </button>
);

export default FormButton;