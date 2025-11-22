module.exports = function(api) {
  api.cache(() => process.env.ENVFILE);
  
  const envFile = process.env.ENVFILE || '.env';
  
  return {
    presets: ['module:@react-native/babel-preset'],
    plugins: [
      [
        'react-native-reanimated/plugin',
        {
          relativeSourceLocation: true,
        },
      ],
      ['module:react-native-dotenv', {
        moduleName: '@env',
        path: envFile,
        blacklist: null,
        whitelist: null,
        safe: false,
        allowUndefined: true,
      }]
    ],
  };
};