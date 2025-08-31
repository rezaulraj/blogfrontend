import React from "react";
import PropTypes from "prop-types";

const ToolbarButton = ({
  format,
  icon,
  onClick,
  isActive,
  label,
  tooltip,
  disabled,
  count,
  subscript,
  containerClassName,
  showCondition = true,
}) => {
  // Don't render if showCondition is false
  if (!showCondition) {
    return null;
  }

  return (
    <div className={`relative inline-block ${containerClassName || ""}`}>
      <button
        type="button"
        onMouseDown={(event) => {
          event.preventDefault();
          if (!disabled) {
            onClick(format);
          }
        }}
        className={`px-2 py-1 rounded transition-all duration-200 ${
          isActive
            ? "bg-blue-100 text-blue-800 shadow-inner"
            : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        disabled={disabled}
        aria-label={label}
        title={tooltip || label}
        data-format={format}
      >
        {/* Icon container */}
        <div className="relative inline-flex items-center justify-center">
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d={icon}
            />
          </svg>

          {/* Badge/count indicator */}
          {count !== undefined && count > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
              {count > 9 ? "9+" : count}
            </span>
          )}
        </div>

        {/* Subscript text */}
        {subscript && (
          <div className="text-xs mt-1 font-medium">{subscript}</div>
        )}
      </button>
    </div>
  );
};

ToolbarButton.propTypes = {
  format: PropTypes.string.isRequired,
  icon: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
  isActive: PropTypes.bool,
  label: PropTypes.string.isRequired,
  tooltip: PropTypes.string,
  disabled: PropTypes.bool,
  count: PropTypes.number,
  subscript: PropTypes.string,
  containerClassName: PropTypes.string,
  showCondition: PropTypes.bool,
};

ToolbarButton.defaultProps = {
  isActive: false,
  disabled: false,
  showCondition: true,
};

export default ToolbarButton;
