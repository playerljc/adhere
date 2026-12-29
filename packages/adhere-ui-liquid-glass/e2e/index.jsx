import React from 'react';

// 总入口会加载移动端适配，改写 rem 基准值。这里仅加载 PC 环境。
import PC from '@baifendian/adhere-e2e/es/pc';

import Gallery from './Gallery';

import '../es/index.css';
import './index.less';

PC({
  locales: {},
  children: <Gallery />,
});
