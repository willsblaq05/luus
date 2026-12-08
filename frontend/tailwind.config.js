/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: "#F7F3EC",
          soft: "#EFE8DD",
          deep: "#E5DCCD",
        },
        espresso: {
          DEFAULT: "#2B211A",
          soft: "#3D312A",
          light: "#5B4B41",
        },
        walnut: {
          DEFAULT: "#6B5344",
          light: "#7A6152",
        },
        bronze: {
          DEFAULT: "#A98657",
          light: "#C4A57B",
          dark: "#7E5E30",
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        body: ['"Inter"', "system-ui", "sans-serif"],
      },
      letterSpacing: {
        wider2: "0.15em",
        widest2: "0.25em",
      },
      maxWidth: {
        shell: "80rem",
      },
      transitionTimingFunction: {
        elegant: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
