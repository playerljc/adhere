module.exports = {
  overrides: [
    {
      // 保留上游计数器和 WebGL 绘制循环的自增写法，避免同步时改写第三方源码。
      files: ['src/liquid-glass/**/*.{ts,tsx}'],
      rules: { 'no-plusplus': 'off' },
    },
  ],
};
