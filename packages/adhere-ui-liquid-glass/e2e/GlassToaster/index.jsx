import React, { useEffect, useRef, useState } from 'react';

import { GlassButton, GlassToaster, toast } from '../../es';
import { Example } from '../_shared';

const labels = { less: '收起', clear: '全部清除' };

export default function ToasterExample() {
  const ids = useRef(new Set());
  const [bottom, setBottom] = useState(false);
  const side = bottom ? 'bottom' : 'top';
  const [gather, setGather] = useState(true);
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    const owned = ids.current;
    return () => {
      for (const id of owned) toast.dismiss(id);
      owned.clear();
    };
  }, []);

  function notify(type, title, description) {
    const id = toast[type](title, {
      description,
      duration: 7000,
      onDismiss: () => ids.current.delete(id),
    });
    ids.current.add(id);
  }

  return (
    <>
      <GlassToaster
        aria-label="工作区通知"
        title="工作区"
        labels={labels}
        side={side}
        maxVisible={3}
        gather={gather}
      />
      <Example
        title="工作区全局通知"
        description="三种操作共享一个通知容器。连续触发后点击通知堆，可展开、收起或全部清除。"
        column
      >
        <div className="lg-row">
          <GlassButton
            onClick={() => {
              setSaved((n) => n + 1);
              notify('success', '草稿已保存', '本次编辑 · 第 ' + (saved + 1) + ' 版');
            }}
          >
            保存草稿
          </GlassButton>
          <GlassButton
            onClick={() => notify('warning', '存储空间不足', '剩余 125 MB，请清理历史版本。')}
          >
            空间预警
          </GlassButton>
          <GlassButton
            onClick={() => notify('error', '同步失败', '当前处于离线状态，草稿已保留。')}
          >
            模拟断网
          </GlassButton>
        </div>
        <output className="lg-result">本次编辑已保存 {saved} 版</output>
      </Example>
      <Example
        title="通知停靠位置"
        description="调整停靠边缘或关闭页面聚拢动效，再发送一条预览通知。"
        column
        plain
      >
        <div className="lg-row">
          <label>
            通知位置{' '}
            <select value={side} onChange={(event) => setBottom(event.target.value === 'bottom')}>
              <option value="top">右上角</option>
              <option value="bottom">右下角</option>
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={gather}
              onChange={(event) => setGather(event.target.checked)}
            />
            页面聚拢
          </label>
        </div>
        <button
          type="button"
          className="lg-action"
          onClick={() =>
            notify(
              'info',
              '通知预览',
              (side === 'top' ? '右上角' : '右下角') + (gather ? ' · 聚拢已开启' : ' · 聚拢已关闭'),
            )
          }
        >
          发送预览
        </button>
      </Example>
    </>
  );
}
