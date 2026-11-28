import postcssPresetEnv from 'postcss-preset-env';

export default {
  plugins: [
    postcssPresetEnv({
      stage: 2,
      // Prefer features already implemented by at least two browser engines.
      minimumVendorImplementations: 2,
    }),
  ],
};
