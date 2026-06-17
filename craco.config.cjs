const path = require('path');

module.exports = {
  webpack: {
    configure: (webpackConfig, { env, paths }) => {
      // Add path alias for @ imports
      webpackConfig.resolve = {
        ...webpackConfig.resolve,
        alias: {
          ...webpackConfig.resolve.alias,
          '@': path.resolve(__dirname, 'src'),
        },
      };

      // Relax CssMinimizerPlugin: disable postcss-calc transform so it
      // doesn't crash on Tailwind-v4-style `--spacing()` expressions
      // imported from node_modules (cmdk / Radix).
      const minimizers = webpackConfig.optimization?.minimizer || [];
      minimizers.forEach((plugin) => {
        if (plugin?.constructor?.name === 'CssMinimizerPlugin' && plugin.options) {
          plugin.options.minimizerOptions = {
            ...(plugin.options.minimizerOptions || {}),
            preset: [
              'default',
              { calc: false, convertMatrix3dTransform: false }
            ]
          };
        }
      });

      return webpackConfig;
    },
  },
};
