'use client';

import { useSyncExternalStore } from 'react';

import AdhereIntl from '@baifendian/adhere-util-intl';

// Native Node ESM exposes the CommonJS module object as its default export.
export const service =
  (AdhereIntl as typeof AdhereIntl & { default?: typeof AdhereIntl }).default ?? AdhereIntl;
const pending = { get: () => '' };

/** The host initializes the shared catalog. A reload also updates portals and memoized children. */
export function useIntl(): Pick<typeof AdhereIntl, 'get'> {
  useSyncExternalStore(service.subscribe, service.getRevision, service.getRevision);
  return service.isInit() ? service : pending;
}
