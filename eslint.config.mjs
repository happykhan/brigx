import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/no-require-imports": "warn",
      "no-console": "off",
    },
  },
  {
    ignores: [
      "__tests__/**",
      "node_modules/**",
      "dist/**",
      ".next/**",
      ".venv-docs/**",
      "out/**",
      "site/**",
      ".pixi/**",
      "public/wasm/**",
      "public/docs/**",
      "jest.config.js",
      "jest.setup.js",
      "tailwind.config.ts",
      "postcss.config.mjs",
    ],
  }
);
