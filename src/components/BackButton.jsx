import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

/**
 * Reusable BackButton component with premium glassmorphism design,
 * smooth hover animations, dark mode compatibility, and full accessibility support.
 */
const BackButton = ({
  title = "",
  showText = true,
  fallbackRoute = "",
  className = "",
  iconOnly = false,
  disabled = false,
  variant = "medium", // small, medium, large
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = (e) => {
    e.preventDefault();
    if (disabled) return;

    // Check if browser history exists in this session/tab
    const hasHistory = window.history.state && window.history.state.idx > 0;

    if (hasHistory) {
      navigate(-1);
    } else {
      if (fallbackRoute) {
        navigate(fallbackRoute);
      } else {
        // Navigate to Dashboard as fallback:
        // if inside admin pages, go to /admin/dashboard, otherwise go to / (Home)
        navigate(location.pathname.toLowerCase().startsWith("/admin") ? "/admin/dashboard" : "/");
      }
    }
  };

  // Size variants configuration
  const sizeClasses = {
    small: {
      btn: "text-xs gap-1.5 h-9 px-3 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0",
      iconBtn: "w-9 h-9 min-w-[44px] min-h-[44px]",
      iconSize: 14,
    },
    medium: {
      btn: "text-sm gap-2 h-11 px-4 min-w-[44px] min-h-[44px]",
      iconBtn: "w-11 h-11 min-w-[44px] min-h-[44px]",
      iconSize: 18,
    },
    large: {
      btn: "text-base gap-2.5 h-12 px-5 min-w-[44px] min-h-[44px]",
      iconBtn: "w-12 h-12 min-w-[44px] min-h-[44px]",
      iconSize: 22,
    },
  };

  const activeSize = sizeClasses[variant] || sizeClasses.medium;

  return (
    <motion.button
      type="button"
      onClick={handleBack}
      disabled={disabled}
      aria-label={title ? `Back to ${title}` : "Go back"}
      whileHover={disabled ? {} : { scale: 1.04 }}
      whileTap={disabled ? {} : { scale: 0.96 }}
      className={`
        relative group flex items-center justify-center rounded-full
        back-btn-glass text-gray-700
        shadow-sm hover:shadow-md transition-shadow duration-250
        focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:shadow-none
        overflow-hidden select-none cursor-pointer
        ${iconOnly ? activeSize.iconBtn : activeSize.btn}
        ${className}
      `}
    >
      {/* Ripple/Gradient Hover Overlay */}
      <span className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-250 rounded-full" />

      {/* Arrow Icon with Framer Motion slide */}
      <motion.span
        variants={{
          hover: { x: -3 },
          initial: { x: 0 },
        }}
        initial="initial"
        whileHover={disabled ? "initial" : "hover"}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="flex items-center justify-center z-10"
      >
        <ArrowLeft size={activeSize.iconSize} />
      </motion.span>

      {/* Text display */}
      {!iconOnly && (
        <span className="font-semibold flex items-center gap-1.5 z-10">
          <span className="block">{showText ? "Back" : ""}</span>
          {title && (
            <>
              <span className="text-gray-400 dark:text-slate-500 hidden sm:inline font-normal">|</span>
              <span className="text-gray-900 dark:text-slate-100 font-medium hidden sm:inline">{title}</span>
            </>
          )}
        </span>
      )}

      {/* Active click ripple effect container */}
      <span className="absolute inset-0 bg-blue-500/10 scale-0 group-active:scale-100 transition-transform duration-150 rounded-full" />
    </motion.button>
  );
};

export default BackButton;
