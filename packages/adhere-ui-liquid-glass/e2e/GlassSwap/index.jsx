import React, { useState } from 'react';

import { GlassStyles, GlassSwap, Icon } from '../../es';
import { Example } from '../_shared';

export default function Swap() {
  const [subscribed, setSubscribed] = useState(false);
  return (
    <Example title="替换图标和文字" description="同一按钮内分别更新图标与标签，文字会逐字进入。">
      <GlassStyles />
      <button
        type="button"
        className="lg-action"
        aria-pressed={subscribed}
        onClick={() => setSubscribed(!subscribed)}
      >
        <GlassSwap>
          <Icon name={subscribed ? 'check' : 'plus'} />
        </GlassSwap>
        <GlassSwap>{subscribed ? '已订阅' : '订阅更新'}</GlassSwap>
      </button>
    </Example>
  );
}
