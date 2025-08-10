module.exports = {
  env: {
    browser: false,
    commonjs: true,
    es6: true,
    node: true,
    jest: true,
  },
  extends: [
    'airbnb-base',
    'plugin:node/recommended',
    'plugin:security/recommended',
    'prettier',
  ],
  plugins: ['node', 'security', 'prettier'],
  globals: {
    Atomics: 'readonly',
    SharedArrayBuffer: 'readonly',
  },
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  rules: {
    // Prettier integration
    'prettier/prettier': 'error',

    // Console and debugging
    'no-console': process.env.NODE_ENV === 'production' ? 'error' : 'warn',
    'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'warn',

    // Variables
    'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'no-var': 'error',
    'prefer-const': 'error',

    // Functions
    'func-names': 'off',
    'no-param-reassign': ['error', { props: false }],
    'prefer-arrow-callback': 'error',

    // Objects and Arrays
    'object-shorthand': 'error',
    'prefer-destructuring': ['error', { object: true, array: false }],

    // Strings
    'prefer-template': 'error',
    'template-curly-spacing': 'error',

    // Control flow
    'consistent-return': 'off',
    'no-else-return': 'error',
    'no-lonely-if': 'error',

    // Error handling
    'no-throw-literal': 'error',
    'prefer-promise-reject-errors': 'error',

    // Async/Await
    'no-async-promise-executor': 'error',
    'no-await-in-loop': 'warn',
    'prefer-promise-reject-errors': 'error',

    // Node.js specific
    'node/no-unsupported-features/es-syntax': 'off',
    'node/no-missing-import': 'off',
    'node/no-unpublished-require': 'off',

    // Security
    'security/detect-object-injection': 'warn',
    'security/detect-non-literal-regexp': 'warn',

    // Import/Export
    'import/prefer-default-export': 'off',
    'import/no-dynamic-require': 'warn',
    'import/no-extraneous-dependencies': [
      'error',
      {
        devDependencies: [
          '**/*.test.js',
          '**/*.spec.js',
          '**/test/**',
          '**/tests/**',
          '**/__tests__/**',
          '**/jest.config.js',
          '**/jest.setup.js',
        ],
      },
    ],

    // Complexity
    complexity: ['warn', 10],
    'max-depth': ['warn', 4],
    'max-lines': ['warn', 300],
    'max-lines-per-function': ['warn', 50],
    'max-params': ['warn', 4],

    // Style (handled by Prettier, but keeping some for logic)
    'max-len': 'off', // Handled by Prettier
    'comma-dangle': 'off', // Handled by Prettier
    'object-curly-spacing': 'off', // Handled by Prettier
    'quotes': 'off', // Handled by Prettier
    'semi': 'off', // Handled by Prettier
    'indent': 'off', // Handled by Prettier
  },
  overrides: [
    {
      files: ['**/*.test.js', '**/*.spec.js'],
      env: {
        jest: true,
      },
      rules: {
        'no-unused-expressions': 'off',
        'max-lines-per-function': 'off',
      },
    },
    {
      files: ['src/scripts/**/*.js'],
      rules: {
        'no-console': 'off',
      },
    },
  ],
};