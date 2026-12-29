import React, { useState } from 'react';

import { Checkbox } from '../../es';
import { Example } from '../_shared';

const files = /** @type {const} */ ([
  { name: 'agenda', label: '会议日程', size: 'sm' },
  { name: 'notes', label: '会议纪要', size: 'md' },
  { name: 'slides', label: '演示文稿', size: 'lg' },
]);

export default function CheckboxDemo() {
  const [selected, setSelected] = useState(['agenda', 'notes']);
  const [accepted, setAccepted] = useState(false);

  return (
    <>
      <Example
        title="打包会议资料"
        description="选择要下载的附件，或一键全选。三行分别展示小、中、大尺寸，点击文字也能切换。"
      >
        <div className="lg-stack">
          {files.map(({ name, label, size }) => (
            <Checkbox
              key={name}
              name={name}
              size={size}
              label={label}
              checked={selected.includes(name)}
              onChange={(checked) =>
                setSelected(
                  checked ? [...selected, name] : selected.filter((item) => item !== name),
                )
              }
            />
          ))}
          <div className="lg-row">
            <span className="lg-result" role="status">
              已选 {selected.length} / {files.length} 份附件
            </span>
            <button
              type="button"
              className="lg-action"
              onClick={() =>
                setSelected(selected.length === files.length ? [] : files.map(({ name }) => name))
              }
            >
              {selected.length === files.length ? '清空选择' : '全部选中'}
            </button>
          </div>
        </div>
      </Example>
      <Example
        title="订阅偏好"
        description="圆形复选框可以自定义选中色和按压幅度。必要的安全通知始终开启。"
        plain
      >
        <div className="lg-stack">
          <Checkbox
            shape="circle"
            color="#008269"
            swell={1.3}
            label="每周精选"
            description="每周一发送一封精选邮件"
            checked={accepted}
            onChange={setAccepted}
          />
          <Checkbox
            shape="circle"
            label="账户安全提醒"
            description="用于登录异常和密码变更"
            checked
            disabled
          />
          <span className="lg-result" role="status">
            {accepted ? '已订阅每周精选和安全提醒' : '仅接收安全提醒'}
          </span>
        </div>
      </Example>
    </>
  );
}
