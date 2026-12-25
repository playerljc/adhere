import React, { useState } from 'react';

import FieldGeneratorToDict from '../../src/index';
import { UserData, names } from '../dict/dict/dict.test.config';

const columns = [{ dataIndex: 'title', title: '姓名' }];
// 下拉框关闭时也要显示尚未加载的第 2 页记录的姓名。
const defaultOptions = [UserData[12]];

export default () => {
  const [value, setValue] = useState(() => defaultOptions.map((item) => item.value));
  const DictComponent = FieldGeneratorToDict.getDictComponent(
    names.SystemUserPagin!,
    FieldGeneratorToDict.ComponentNames.Transfer.TablePagingSelect,
  );

  return (
    <DictComponent
      style={{ width: 800 }}
      placeholder="请选择用户"
      value={value}
      onChange={setValue}
      defaultOptions={defaultOptions}
      pagingProps={{ defaultLimit: 10 }}
      optionFilterProp="label"
      leftColumns={columns}
      rightColumns={columns}
      transferProps={{ showSearch: true, render: (item) => item.title }}
      allowClear
    />
  );
};
