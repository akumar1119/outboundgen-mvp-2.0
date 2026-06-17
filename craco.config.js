// craco.config.js
// CRA override: silence the CssMinimizerPlugin postcss-calc parse error
// caused by Tailwind-v4-style `--spacing()` expressions imported from
// node_modules (cmdk/Radix). We disable calc resolution in the minifier
// so the build completes; the CSS still works at runtime.

module.exports = {
  webpack: {
    configure(webpackConfig) {
      // Find the CssMinimizerPlugin instance and relax its config
      const minimizers = webpackConfig.optimization?.minimizer || [];
      minimizers.forEach((plugin) => {
        // CssMinimizerPlugin exposes options.minimizerOptions
        if (plugin?.constructor?.name === 'CssMinimizerPlugin' && plugin.options) {
          plugin.options.minimizerOptions = {
            ...(plugin.options.minimizerOptions || {}),
            preset: [
              'default',
              {
                calc: false,        // skip calc() transformation (avoids postcss-calc crash)
                convertMatrix3dTransform: false
              }
            ]
          };
        }
      });
      return webpackConfig;
    }
  }
};
