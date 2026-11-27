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
          navy: "#0F172A", // Deep Navy / Primary text & dark accents
          "navy-light": "#1E293B",
          indigo: "#2563EB", // Primary interactive CTA & links
          "indigo-hover": "#1D4ED8",
          "indigo-light": "#EFF6FF",
          dark: "#0A0F1D",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          canvas: "#F8FAFC", // Clean light canvas ground
          muted: "#F1F5F9",
          border: "#E2E8F0", // Slate 200 clean boundaries
          "border-strong": "#CBD5E1",
          subtle: "#F8FAFC",
        },
        semantic: {
          success: "#16A34A", // Present / Verified / Approved
          "success-light": "#DCFCE7",
          "success-text": "#15803D",
          warning: "#D97706", // Late / Pending / Unsubmitted
          "warning-light": "#FEF3C7",
          "warning-text": "#B45309",
          danger: "#DC2626", // Absent / Overdue / System alert
          "danger-light": "#FEE2E2",
          "danger-text": "#B91C1C",
          info: "#0284C7", // Notices / Circulars
          "info-light": "#E0F2FE",
          "info-text": "#0369A1",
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
        heading: [
          "var(--font-jakarta)",
          "Plus Jakarta Sans",
          "Inter",
          "sans-serif",
        ],
      },
      borderRadius: {
        sm: "0.25rem", // 4px micro elements & inner chips
        DEFAULT: "0.5rem", // 8px form controls, buttons, triggers
        md: "0.75rem", // 12px
        lg: "1rem", // 16px structural surfaces, cards, tables
        xl: "1.5rem",
        full: "9999px", // 9999px status pills, badge counts
      },
      boxShadow: {
        subtle: "0 1px 3px 0 rgba(15, 23, 42, 0.05)",
        card: "0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04)",
        elevation: "0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.05)",
        dropdown: "0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
