import type { Config } from "tailwindcss";

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ground: token("ground"),
        panel: token("panel"),
        sunken: token("sunken"),
        line: token("line"),
        edge: token("edge"),
        focus: token("focus"),
        ink: { DEFAULT: token("ink"), soft: token("ink-soft") },
        beam: { DEFAULT: token("beam"), ink: token("beam-ink"), soft: token("beam-soft") },
        sign: {
          DEFAULT: token("sign"),
          strong: token("sign-strong"),
          ink: token("sign-ink"),
          soft: token("sign-soft"),
          line: token("sign-line"),
        },
        lamp: { DEFAULT: token("lamp"), strong: token("lamp-strong"), ink: token("lamp-ink") },
        meter: {
          DEFAULT: token("meter"),
          edge: token("meter-edge"),
          ink: token("meter-ink"),
          soft: token("meter-soft"),
          good: token("meter-good"),
          bad: token("meter-bad"),
        },
        earn: { DEFAULT: token("earn"), soft: token("earn-soft") },
        alert: {
          DEFAULT: token("alert"),
          strong: token("alert-strong"),
          ink: token("alert-ink"),
          soft: token("alert-soft"),
        },
        data: { net: token("data-net"), fuel: token("data-fuel"), fee: token("data-fee") },
      },
      fontFamily: {
        sans: ["var(--font-overpass)", "system-ui", "sans-serif"],
        mono: ["var(--font-overpass-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        control: "8px",
        panel: "12px",
        sign: "16px",
      },
      boxShadow: {
        // Filete negro interior de las señales de aviso.
        keyline: "inset 0 0 0 2px rgb(var(--lamp)), inset 0 0 0 4px rgb(var(--lamp-ink))",
      },
      keyframes: {
        rise: {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        rise: "rise 180ms ease-out",
      },
    },
  },
  plugins: [],
};

export default config;