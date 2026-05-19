module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Space Grotesk", "ui-sans-serif", "system-ui"],
        body: ["Source Sans 3", "ui-sans-serif", "system-ui"]
      },
      colors: {
        ink: "#0b1220",
        canvas: "#f5f6f8",
        accent: "#2563eb",
        accentSoft: "#dbeafe"
      }
    }
  },
  plugins: []
};
