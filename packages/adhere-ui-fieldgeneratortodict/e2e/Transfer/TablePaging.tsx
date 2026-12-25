import React, { useState } from 'react';

import FieldGeneratorToDict from '../../src/index';
import { UserData, names } from '../dict/dict/dict.test.config';

const columns = [{ dataIndex: 'title', title: '姓名' }];
// 模拟编辑时随表单返回的已选行，分别位于第 2、3 页。
const defaultOptions = [UserData[12], UserData[21]];

export default () => {
  const [targetKeys, setTargetKeys] = useState(() => defaultOptions.map((item) => item.value));
  const DictComponent =
    FieldGeneratorToDict.Components[
      FieldGeneratorToDict.genDictComponentName(
        names.SystemUserPagin!,
        FieldGeneratorToDict.ComponentNames.Transfer.TablePaging,
      )
    ];

  return (
    <DictComponent
      style={{ width: 800 }}
      targetKeys={targetKeys}
      onChange={setTargetKeys}
      defaultOptions={defaultOptions}
      pagingProps={{ defaultLimit: 10 }}
      showSearch
      optionFilterProp="label"
      leftColumns={columns}
      rightColumns={columns}
      render={(item) => item.title}
    />
  );
};
