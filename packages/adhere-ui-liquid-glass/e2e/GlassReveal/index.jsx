import React, { useState } from 'react';

import { GlassReveal, Icon, Switch } from '../../es';
import { Example } from '../_shared';

export default function Reveal() {
  const [shown, setShown] = useState(false);
  return (
    <Example
      title="工具栏标签"
      description="左侧保留图标并展开文字，右侧在图标与文字之间切换。"
      column
    >
      <div className="lg-row">
        <span className="lg-action" style={{ cursor: 'default' }}>
          <GlassReveal keep shown={shown} word="设置">
            <Icon name="settings" />
          </GlassReveal>
        </span>
        <span className="lg-action" style={{ cursor: 'default' }}>
          <GlassReveal shown={shown} word="通知">
            <Icon name="bell" />
          </GlassReveal>
        </span>
      </div>
      <Switch label="显示文字" checked={shown} onChange={setShown} />
    </Example>
  );
}
