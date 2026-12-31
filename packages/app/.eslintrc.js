const config = require('@backstage/cli/config/eslint-factory')(__dirname);

module.exports = {
  ...config,
  rules: {
    ...config.rules,
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['@material-ui/*', '@mui/*'],
            message:
              'Material UI is being retired by Backstage. Use @backstage/ui and @remixicon/react instead.',
          },
        ],
      },
    ],
  },
};
