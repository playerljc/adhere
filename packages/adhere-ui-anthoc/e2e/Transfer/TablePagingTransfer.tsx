import { Button, Form, Space, Typography } from 'antd';
import React from 'react';

import Transfer from '../../src/transfer';
import type { PagingWrapperProps } from '../../src/types';

const members = Array.from({ length: 32 }, (_, index) => ({
  value: index + 1,
  label: `成员 ${index + 1}`,
  department: ['研发', '设计', '市场'][index % 3],
  disabled: index === 3,
}));

const pagingProps: PagingWrapperProps<(typeof members)[number]> = {
  defaultLimit: 5,
  async loadData(page, limit, query) {
    const keyword = typeof query === 'string' ? query : query?.label ?? '';
    const rows = members.filter(
      ({ label, department }) => label.includes(keyword) || department.includes(keyword),
    );
    return { totalCount: rows.length, data: rows.slice((page - 1) * limit, page * limit) };
  },
};

const columns = [
  { title: '姓名', dataIndex: 'label' },
  { title: '部门', dataIndex: 'department' },
];
const defaultOptions = [members[1], members[26]];
const initialKeys = defaultOptions.map(({ value }) => value);
const pagingTransferProps = {
  pagingProps,
  defaultOptions,
  leftColumns: columns,
  rightColumns: columns,
  optionFilterProp: ['label', 'department'],
  searchDebounceWait: 300,
};
const transferProps = {
  titles: ['可选成员', '已选成员'],
  showSearch: true,
  styles: { section: { width: '48%', height: 400 } },
};

export default () => {
  const [form] = Form.useForm();

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={{ transfer: initialKeys, select: initialKeys }}
      style={{ maxWidth: 960, padding: 16 }}
    >
      <Typography.Paragraph>
        成员 27 不在第一页，通过 defaultOptions 回显。勾选成员 1，翻页后搜索“设计”，再勾选成员 8
        并一起移入右侧。清除搜索后可查看左侧禁选状态，再从右侧移回。
      </Typography.Paragraph>
      <Form.Item name="transfer" label="TablePagingTransfer" valuePropName="targetKeys">
        <Transfer.TablePagingTransfer {...pagingTransferProps} {...transferProps} />
      </Form.Item>
      <Form.Item name="select" label="TablePagingTransferSelect">
        <Transfer.TablePagingTransferSelect
          {...pagingTransferProps}
          transferProps={transferProps}
          placeholder="按姓名或部门搜索"
          allowClear
        />
      </Form.Item>
      <Space wrap>
        <Button onClick={() => form.setFieldsValue({ transfer: [], select: [] })}>清空</Button>
        <Button onClick={() => form.resetFields()}>重置</Button>
        <Form.Item noStyle shouldUpdate>
          {() => (
            <Typography.Text code>{JSON.stringify(form.getFieldsValue(true))}</Typography.Text>
          )}
        </Form.Item>
      </Space>
    </Form>
  );
};
