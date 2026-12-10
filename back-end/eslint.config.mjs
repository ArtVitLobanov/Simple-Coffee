export default [
  {
    files: ["**/*.{js,ts}"],
    ignores: ["dist/**", "node_modules/**"],
    rules: {
      "no-unused-vars": "off",
      "no-undef": "off",
      "no-console": "off"
    }
  }
];