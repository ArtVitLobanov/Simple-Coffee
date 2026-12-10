export default [
  {
    files: ["**/*.{js,ts}"],
    ignores: [".angular/**", "dist/**", "node_modules/**"],
    rules: {
      "no-unused-vars": "off",
      "no-undef": "off",
      "no-console": "off"
    }
  }
];