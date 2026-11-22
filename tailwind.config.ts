import type { Config } from "tailwindcss";

const config: Config = {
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
          indigo: "#2563EB", // Academic Indigo (Primary interactive accent)
          "indigo-hover": "#1D4ED8",
          dark: "#0A0F1D",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          canvas: "#F8FAFC",
          muted: "#F1F5F9",
          border: "#E2E8F0",
        },
        semantic: {
          success: "#10B981", // Attendance Present / Passing
          warning: "#F59E0B", // Late / Unsubmitted draft
          danger: "#EF4444", // Absent / Critical alerts
          info: "#06B6D4", // Circulars / Notices
        },
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
