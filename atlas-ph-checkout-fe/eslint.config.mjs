import _import from "eslint-plugin-import";
import typescriptEslint from "@typescript-eslint/eslint-plugin";
import { fixupPluginRules } from "@eslint/compat";
import globals from "globals";
import tsParser from "@typescript-eslint/parser";
import path from "node:path";
import { fileURLToPath } from "node:url";
import js from "@eslint/js";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: js.configs.recommended,
  allConfig: js.configs.all
});

export default [...compat.extends("prettier"), {
  plugins: {
    import: fixupPluginRules(_import),
    "@typescript-eslint": typescriptEslint
  },

  languageOptions: {
    globals: {
      ...globals.browser,
      ...globals.node,
    },

    parser: tsParser,
    ecmaVersion: 5,
    sourceType: "module",

    parserOptions: {
      project: "tsconfig.json",
    },
  },
  ignores: ["internal/src/assets/scripts/web-animations-2.2.5.min.js"],

  rules: {
    "@typescript-eslint/indent": ["error", 2, {
      FunctionDeclaration: {
        parameters: "first",
      },

      FunctionExpression: {
        parameters: "first",
      },
    }],

    "@typescript-eslint/member-delimiter-style": ["error", {
      multiline: {
        delimiter: "semi",
        requireLast: true,
      },

      singleline: {
        delimiter: "semi",
        requireLast: false,
      },
    }],

    "@typescript-eslint/naming-convention": ["error", {
      selector: "variable",
      format: ["camelCase", "UPPER_CASE"],
      leadingUnderscore: "forbid",
      trailingUnderscore: "forbid",
    }],

    "@typescript-eslint/no-shadow": ["error", {
      hoist: "all",
    }],

    "@typescript-eslint/prefer-namespace-keyword": "error",
    "@typescript-eslint/quotes": ["error", "double"],
    "@typescript-eslint/semi": ["error", "always"],
    "@typescript-eslint/type-annotation-spacing": "error",
    "brace-style": ["error", "1tbs"],
    "eol-last": "error",
    eqeqeq: ["error", "smart"],

    "id-denylist": [
      "error",
      "any",
      "Number",
      "number",
      "String",
      "string",
      "Boolean",
      "boolean",
      "Undefined",
      "undefined",
    ],

    "id-match": "error",
    "import/no-default-export": "error",

    "import/order": ["error", {
      alphabetize: {
        caseInsensitive: true,
        order: "asc",
      },

      "newlines-between": "ignore",

      groups: [
        ["builtin", "external", "internal", "unknown", "object", "type"],
        "parent",
        ["sibling", "index"],
      ],

      distinctGroup: false,
      pathGroupsExcludedImportTypes: [],

      pathGroups: [{
        pattern: "./",

        patternOptions: {
          nocomment: true,
          dot: true,
        },

        group: "sibling",
        position: "before",
      }, {
        pattern: ".",

        patternOptions: {
          nocomment: true,
          dot: true,
        },

        group: "sibling",
        position: "before",
      }, {
        pattern: "..",

        patternOptions: {
          nocomment: true,
          dot: true,
        },

        group: "parent",
        position: "before",
      }, {
        pattern: "../",

        patternOptions: {
          nocomment: true,
          dot: true,
        },

        group: "parent",
        position: "before",
      }],
    }],

    indent: "off",

    "max-len": ["error", {
      code: 120,
    }],

    "no-eval": "error",
    "no-multiple-empty-lines": "error",
    "no-redeclare": "error",
    "no-shadow": "off",
    "no-trailing-spaces": "error",
    "no-underscore-dangle": "error",
    "no-var": "error",
    quotes: "off",
    semi: "off",

    "spaced-comment": ["error", "always", {
      markers: ["/"],
    }],
  },
}];