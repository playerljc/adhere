import React, { useState } from 'react';

import { Field, FieldLabel } from '@ui-sdk/react/field';

import { GlassInput, GlassInputError } from '../../es';
import { Example } from '../_shared';

export default function InputExample() {
  const [name, setName] = useState('studio');
  const [address, setAddress] = useState('');
  return (
    <>
      <Example
        title="预览站点地址"
        description="输入子域名，前后缀保持不变。点清除按钮可以重新输入。"
        column
      >
        <GlassInput
          aria-label="站点子域名"
          size="lg"
          start="https://"
          end=".example"
          placeholder="站点名称"
          value={name}
          onValueChange={setName}
          clearLabel="清空子域名"
        />
        <output className="lg-result" style={{ overflowWrap: 'anywhere' }}>
          {name ? 'https://' + name + '.example' : '请设置站点名称'}
        </output>
      </Example>
      <Example
        title="订阅每周简报"
        description="先留空或输入不完整的邮箱，再提交有效地址。这里只预览结果，不会发送邮件。"
        column
      >
        <form
          className="lg-stack"
          onSubmit={(event) => {
            event.preventDefault();
            setAddress(String(new FormData(event.currentTarget).get('email') ?? ''));
          }}
        >
          <Field name="email" style={{ display: 'grid', gap: 8, minWidth: 0 }}>
            <FieldLabel>接收邮箱</FieldLabel>
            <GlassInput
              type="email"
              name="email"
              placeholder="name@example.com"
              required
              clearLabel="清空邮箱"
              onValueChange={() => setAddress('')}
            />
            <GlassInputError match="valueMissing">请输入邮箱</GlassInputError>
            <GlassInputError match="typeMismatch">邮箱格式不完整</GlassInputError>
          </Field>
          <div className="lg-row" style={{ marginTop: 26 }}>
            <button type="submit" className="lg-action">
              确认订阅
            </button>
            <output className="lg-result" style={{ overflowWrap: 'anywhere' }}>
              {address && '简报收件人 · ' + address}
            </output>
          </div>
        </form>
      </Example>
      <Example
        title="订单资料"
        description="小号订单编号为只读，配送区域已锁定。备注框不显示清除按钮。"
        column
        plain
      >
        <GlassInput aria-label="订单编号" size="sm" start="订单" value="LG-2048" readOnly />
        <GlassInput aria-label="配送区域" start="区域" defaultValue="华东仓" disabled />
        <GlassInput
          aria-label="订单备注"
          size="lg"
          surface="frosted"
          clearable={false}
          placeholder="添加订单备注"
        />
      </Example>
    </>
  );
}
