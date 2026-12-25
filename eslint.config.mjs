import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

// `next lint` y `next build` guardan caché, y ESLint 9 solo puede hacerlo si el
// parser tiene nombre. El de eslint-config-next 15.1 no lo trae.
const withNamedParser = (config) => {
  const parser = config.languageOptions?.parser;
  if (!parser || parser.meta) return config;
  return {
    ...config,
    languageOptions: {
      ...config.languageOptions,
      parser: { ...parser, meta: { name: "eslint-config-next/parser" } },
    },
  };
};

const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals").map(withNamedParser),
];

export default config;
