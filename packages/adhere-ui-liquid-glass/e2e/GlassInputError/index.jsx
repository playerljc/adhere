import React, { useState } from 'react';

import { Field, FieldLabel } from '@ui-sdk/react/field';

import { GlassInput, GlassInputError } from '../../es';
import { Example } from '../_shared';

export default function InputErrorExample() {
  const [shown, setShown] = useState(false);
  const [accepted, setAccepted] = useState('');
  return (
    <Example
      title="校验取件码"
      description="留空和格式不符会触发不同提示。提示在 3 秒后收起，再次提交可重新查看。"
    >
      <form
        className="lg-stack"
        onSubmit={(event) => {
          event.preventDefault();
          setAccepted(String(new FormData(event.currentTarget).get('pickup') ?? ''));
        }}
      >
        <Field name="pickup" style={{ minWidth: 0, display: 'grid', gap: 8 }}>
          <FieldLabel>六位数字取件码</FieldLabel>
          <GlassInput
            name="pickup"
            placeholder="例如 035178"
            inputMode="numeric"
            pattern="[0-9]{6}"
            required
            clearLabel="清空取件码"
            onValueChange={() => setAccepted('')}
          />
          <GlassInputError match="valueMissing" hideAfter={3000} onShownChange={setShown}>
            请先输入取件码
          </GlassInputError>
          <GlassInputError match="patternMismatch" hideAfter={3000} onShownChange={setShown}>
            取件码应为六位数字
          </GlassInputError>
        </Field>
        <div className="lg-row" style={{ marginTop: 30 }}>
          <button type="submit" className="lg-action">
            检查格式
          </button>
          <output className="lg-result">
            {accepted ? accepted + ' · 格式正确' : shown ? '请根据提示修改' : '等待校验'}
          </output>
        </div>
      </form>
    </Example>
  );
}
