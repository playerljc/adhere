import React, { useState } from 'react';

import { GlassSelect } from '../../es';
import { Example } from '../_shared';

const sites = [
  { group: '滨江区', value: 'library', label: '滨江图书馆', desk: '一层服务台' },
  { group: '滨江区', value: 'park', label: '江畔公园', desk: '南门驿站' },
  { group: '老城区', value: 'bookstore', label: '城南书店', desk: '二层收银台' },
  { group: '老城区', value: 'gallery', label: '市美术馆（整修中）', disabled: true },
];

const packages = [
  { value: 'basic', label: '基础包', price: 18 },
  { value: 'family', label: '家庭包', price: 32 },
  { value: 'group', label: '团队包', price: 68 },
];

export default function SelectExample() {
  const [site, setSite] = useState(null);
  const [plan, setPlan] = useState('basic');
  const selected = sites.find((item) => item.value === site);
  const price = packages.find((item) => item.value === plan)?.price;

  return (
    <>
      <Example
        column
        title="查找自提点"
        description="输入“滨江”筛选整个分组，或输入“书店”查找单个网点。整修中的自提点不可选。"
      >
        <GlassSelect
          label="自提点"
          value={site}
          onValueChange={setSite}
          options={sites}
          placeholder="选择网点"
          search="输入城区或网点名"
          empty="没有匹配的自提点"
        />
        <output className="lg-result">
          {selected ? `领取位置 · ${selected.desk}` : '选择后查看领取位置'}
        </output>
      </Example>
      <Example
        column
        title="选择活动物料"
        description="简单选项使用快速展开模式，选择后同步更新费用。"
      >
        <GlassSelect
          label="物料规格"
          options={packages}
          defaultValue="basic"
          onValueChange={setPlan}
          tempo="quick"
          surface="liquid"
        />
        <output className="lg-result">应付金额 · ¥{price}</output>
      </Example>
    </>
  );
}
