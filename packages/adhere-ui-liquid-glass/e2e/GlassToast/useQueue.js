import { useEffect, useState } from 'react';

import { createToaster } from '../../es';

export function useQueue() {
  const [queue] = useState(() => createToaster({ duration: 10000 }));
  useEffect(() => () => queue.dismiss(), [queue]);
  return queue;
}

export const labels = { less: '收起', clear: '全部清除' };
/** @type {import('react').CSSProperties} */
export const textColumn = {
  display: 'grid',
  gap: 3,
  minWidth: 0,
  flex: 1,
  overflowWrap: 'anywhere',
};
