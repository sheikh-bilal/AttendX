"use client";

export default function TypeToggle({ type, onChange }) {
  return (
    <div className="glass p-1.5 2xl:p-2 rounded-xl 2xl:rounded-2xl inline-flex">
      <button
        onClick={() => onChange("check_in")}
        className={`relative px-4 2xl:px-6 lg:px-8 py-2 2xl:py-3 rounded-lg 2xl:rounded-xl font-semibold transition-all duration-300 ${
          type === "check_in" ? "text-white" : "text-[var(--text-tertiary)]"
        }`}
        style={
          type === "check_in"
            ? {
                background: "var(--gradient-success)",
                boxShadow: "0 4px 15px rgba(34, 197, 94, 0.3)",
              }
            : {}
        }
      >
        <span className="flex items-center gap-2 2xl:gap-3">
          <svg
            className="w-4 h-4 2xl:w-5 2xl:h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 16l-4-4m0 0l4-4m-4 4h14"
            />
          </svg>
          <span className="text-sm 2xl:text-base">Check In</span>
        </span>
      </button>

      <button
        onClick={() => onChange("check_out")}
        className={`relative px-4 2xl:px-6 lg:px-8 py-2 2xl:py-3 lg:py-4 rounded-lg 2xl:rounded-xl font-semibold transition-all duration-300 ${
          type === "check_out" ? "text-white" : "text-[var(--text-tertiary)]"
        }`}
        style={
          type === "check_out"
            ? {
                background: "var(--gradient-warning)",
                boxShadow: "0 4px 15px rgba(245, 158, 11, 0.3)",
              }
            : {}
        }
      >
        <span className="flex items-center gap-2 2xl:gap-3">
          <svg
            className="w-4 h-4 2xl:w-5 2xl:h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H3"
            />
          </svg>
          <span className="text-sm 2xl:text-base">Check Out</span>
        </span>
      </button>
    </div>
  );
}
