import React, { useState } from 'react';

import { Switch } from '../../es';
import { Example } from '../_shared';

export default function SwitchDemo() {
  const [enabled, setEnabled] = useState(true);
  const [comments, setComments] = useState(true);
  const [mentions, setMentions] = useState(false);
  const [dark, setDark] = useState(true);
  const sources = [comments && '新评论', mentions && '提及我的消息'].filter(Boolean);

  return (
    <>
      <Example
        title="消息通知"
        description="点击或拖动开关，也可以聚焦后按空格。关闭主开关会禁用下方选项，重新开启时保留原来的选择。"
      >
        <div className="lg-stack">
          <Switch
            label="接收通知"
            size="lg"
            checked={enabled}
            onChange={setEnabled}
            color="#006e65"
          />
          <Switch label="新评论" checked={comments} onChange={setComments} disabled={!enabled} />
          <Switch
            label="提及我的消息"
            size="sm"
            checked={mentions}
            onChange={setMentions}
            disabled={!enabled}
          />
          <span className="lg-result" role="status">
            {enabled
              ? sources.length
                ? `正在接收${sources.join('和')}`
                : '尚未选择消息类型'
              : '所有通知已暂停'}
          </span>
        </div>
      </Example>
      <Example
        title="阅读模式"
        description="标签位于开关左侧。切换时同时改变面板和开关的明暗主题，并观察旋钮的回弹。"
        plain
      >
        <div
          className="lg-stack"
          style={{
            boxSizing: 'border-box',
            padding: 22,
            borderRadius: 18,
            background: dark ? '#17181c' : '#f1f5fa',
            color: dark ? '#f5f5f7' : '#233b59',
          }}
        >
          <div className="lg-row">
            <Switch
              label="深色阅读"
              labelSide="left"
              checked={dark}
              theme={dark ? 'dark' : 'light'}
              color="#7965dc"
              knobBounce={0.5}
              lensScale={1.7}
              onChange={setDark}
            />
          </div>
          <span style={{ textAlign: 'center' }} role="status">
            {dark ? '夜间模式已开启' : '已恢复浅色页面'}
          </span>
        </div>
      </Example>
    </>
  );
}
