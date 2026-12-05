/**
 * Inline spinner for buttons and small loading states.
 * Uses currentColor so it inherits the parent text color.
 */
export default function Spinner({ size = 'sm', className = '', label = 'Loading' }) {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-5 w-5 border-2',
    lg: 'h-8 w-8 border-[3px]',
  };

  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-flex items-center justify-center ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className={`inline-block animate-spin rounded-full border-current border-r-transparent ${
          sizeClasses[size] || sizeClasses.sm
        }`}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
