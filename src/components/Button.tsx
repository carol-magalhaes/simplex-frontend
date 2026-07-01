interface ButtonProps {
  label: string;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

const Button = ({ label, className = "", onClick, disabled = false, type = "button" }: ButtonProps) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-lg bg-purple-800 px-5 py-2.5 text-sm font-bold text-white shadow-md transition-all duration-200 ease-in-out hover:-translate-y-0.5 hover:bg-purple-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-purple-400 disabled:hover:translate-y-0 disabled:hover:shadow-md sm:text-base ${className}`.trim()}
    >
      {label}
    </button>
  );
};

export default Button;
