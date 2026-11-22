import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#0F172A", // Oxford Navy (Primary institutional brand color)
          "navy-light": "#1E293B",
          indigo: "#2563EB", // Academic Indigo (Primary interactive accent)
          "indigo-hover": "#1D4ED8",
          "indigo-light": "#EFF6FF",
          dark: "#0A0F1D",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          canvas: "#F8FAFC",
          muted: "#F1F5F9",
          border: "#E2E8F0",
          "border-strong": "#CBD5E1",
        },
        semantic: {
          success: "#10B981", // Attendance Present / Passing
          "success-light": "#ECFDF5",
          warning: "#F59E0B", // Late / Unsubmitted draft
          "warning-light": "#FFFBEB",
          danger: "#EF4444", // Absent / Critical alerts
          "danger-light": "#FEF2F2",
          info: "#06B6D4", // Circulars / Notices
          "info-light": "#ECFEFF",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      borderRadius: {
        lg: "0.5rem",
        md: "0.375rem",
        sm: "0.25rem",
      },
      boxShadow: {
        subtle: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        card: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
        elevation: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
      },
    },
  },
  plugins: [],
};

export default config;
