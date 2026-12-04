import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      ".next-revalue/**",
      ".next-yes-sales/**",
      "node_modules/**",
      "next-env.d.ts",
      "scripts/**",
      "screenshots/**",
    ],
  },
];

export default config;
