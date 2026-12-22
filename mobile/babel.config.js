module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      [
        "module-resolver",
        {
          root: ["."],
          extensions: [".ios.js", ".ios.ts", ".ios.tsx", ".js", ".ts", ".tsx", ".json"],
          alias: {
            "@": "../src",
            "@mobile": "./src",
          },
        },
      ],
    ],
  };
};
