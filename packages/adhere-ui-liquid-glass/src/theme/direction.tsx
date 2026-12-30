'use client';

import {
  type ReactNode,
  type RefObject,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';

import { service } from '../intl';
import {
  type DirectionPolicy,
  currentLocale,
  domDirection,
  fixedDirection,
  resolveDirection,
} from './resolveDirection';
import type { GlassDirection, GlassDirectionPriority } from './types';

interface DirectionState extends DirectionPolicy {
  locale?: string;
  resolved?: GlassDirection;
}

const DirectionContext = createContext<DirectionState | null>(null);
const idle = () => () => {};
const unknown = () => undefined;
const listeners = new Set<() => void>();
let observer: MutationObserver | undefined;

// Share one observer for DOM-only fallback. Never write back a computed default to the host.
function subscribeDOM(notify: () => void) {
  listeners.add(notify);
  if (!observer && typeof MutationObserver !== 'undefined') {
    observer = new MutationObserver(() => listeners.forEach((read) => read()));
    observer.observe(document.documentElement, {
      subtree: true,
      attributes: true,
      attributeFilter: ['dir'],
    });
  }
  return () => {
    listeners.delete(notify);
    if (!listeners.size) {
      observer?.disconnect();
      observer = undefined;
    }
  };
}

function useLocale(parent: DirectionState | null) {
  const snapshot = parent ? unknown : currentLocale;
  const locale = useSyncExternalStore(parent ? idle : service.subscribe, snapshot, snapshot);
  return parent ? parent.locale : locale;
}

function useDOMFallback(active: boolean, ref?: RefObject<Element | null>) {
  const read = useCallback(() => domDirection(ref?.current), [ref]);
  return useSyncExternalStore(active ? subscribeDOM : idle, active ? read : unknown, unknown);
}

/** dir is omitted when DOM inheritance is the only source, including the first server render. */
export function useDirection(own?: string, ref?: RefObject<Element | null>) {
  const scope = useContext(DirectionContext);
  const locale = useLocale(scope);
  const dir = fixedDirection(own) ?? (scope ? scope.resolved : resolveDirection({}, locale));
  const inherited = useDOMFallback(!dir, ref);
  const direction = dir ?? inherited ?? 'ltr';
  return useMemo(() => ({ dir, direction, isRTL: direction === 'rtl' }), [dir, direction]);
}

interface DirectionScopeProps {
  dir?: string;
  host?: GlassDirection;
  lang?: string;
  priority?: GlassDirectionPriority;
  wrapper?: boolean;
  children?: ReactNode;
}

/** Carry the policy, not only its result: descendants can change the host/locale order. */
export function DirectionScope({
  dir,
  host,
  lang,
  priority,
  wrapper,
  children,
}: DirectionScopeProps) {
  const parent = useContext(DirectionContext);
  const locale = useLocale(parent);
  const mode = dir === 'auto' ? dir : fixedDirection(dir) ?? parent?.mode;
  const hostDir = host ?? parent?.host;
  const hostLang = lang ?? parent?.lang;
  const localeFirst = priority ? priority[0] === 'locale' : parent?.localeFirst;
  const value = useMemo(() => {
    const policy = { mode, host: hostDir, lang: hostLang, localeFirst };
    return { ...policy, locale, resolved: resolveDirection(policy, locale) };
  }, [mode, hostDir, hostLang, localeFirst, locale]);
  return (
    <DirectionContext.Provider value={value}>
      {wrapper ? <DirectionWrapper dir={value.resolved}>{children}</DirectionWrapper> : children}
    </DirectionContext.Provider>
  );
}

function DirectionWrapper({ dir, children }: { dir?: GlassDirection; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const parent = useCallback(() => domDirection(ref.current?.parentElement), []);
  const inherited = useSyncExternalStore(
    dir ? idle : subscribeDOM,
    dir ? unknown : parent,
    unknown,
  );
  return (
    <div ref={ref} dir={dir ?? inherited}>
      {children}
    </div>
  );
}
