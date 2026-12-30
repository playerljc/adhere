import React, { memo, useEffect, useId, useRef, useState } from 'react';

import Intl, { getLocales } from '@baifendian/adhere-util-intl';
import ar_EG from '@baifendian/adhere-util-intl/es/locales/ar_EG';
import en_US from '@baifendian/adhere-util-intl/es/locales/en_US';
import pt_PT from '@baifendian/adhere-util-intl/es/locales/pt_PT';
import zh_CN from '@baifendian/adhere-util-intl/es/locales/zh_CN';

import {
  Checkbox,
  GlassButton,
  GlassCarousel,
  GlassCarouselControls,
  GlassCarouselItem,
  GlassCarouselSlides,
  GlassInput,
  RangeSlider,
  Switch,
  toast,
} from '../../es';
import DirectionPreview from './DirectionPreview';

const dictionaries = { zh_CN, en_US, pt_PT, ar_EG };
const languages = { zh_CN: '简体中文', en_US: '英文', pt_PT: '葡萄牙语', ar_EG: '阿拉伯语' };

function currentLanguage() {
  const code = Intl.getInitOptions()?.currentLocale;
  return typeof code === 'string' && code ? code.replace(/-/g, '_') : 'zh_CN';
}

function readCatalog() {
  const installed = getLocales();
  // PC 入口已有三个语言包。保留宿主追加的词条，补上缺失的公共包。
  return Object.fromEntries(
    Object.entries(dictionaries).map(([code, entries]) => [
      code,
      installed[code] ? [installed[code]] : entries,
    ]),
  );
}

function changeLanguage(currentLocale, locales) {
  // 预览组件通过 key 取词。各公共包的业务词条不完全相同，按当前包建立映射。
  return Intl.init({ currentLocale, mainLanguage: currentLocale, locales }, true);
}

// 全局语言服务的切换和离页还原共用一个队列，避免快速离开再进入时读到上次预览的语言。
let pending = Promise.resolve();

function ClearName({ label, clearLabel = undefined }) {
  const field = useRef(null);
  const [name, setName] = useState('');
  useEffect(() => {
    const button = field.current.querySelector('button[aria-label]');
    if (!button) return;
    const read = () => setName(button.getAttribute('aria-label'));
    read();
    const observer = new MutationObserver(read);
    observer.observe(button, { attributes: true, attributeFilter: ['aria-label'] });
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={field} className="lg-intl-field">
      <GlassInput
        aria-label={label}
        defaultValue={label}
        placeholder="输入文字可再次清空"
        clearLabel={clearLabel}
      />
      <small>
        清除按钮的无障碍名称 · <bdi>{name}</bdi>
      </small>
    </div>
  );
}

// 切换 select 时保留子树，用组件自身的语言订阅刷新内置文案。
const Fields = memo(function Fields() {
  return (
    <div className="lg-intl-stage">
      <div>
        <h3>默认控件文案</h3>
        <Checkbox />
        <Switch />
        <RangeSlider />
      </div>
      <div>
        <h3>默认值与显式属性</h3>
        <ClearName label="展览名称" />
        <ClearName label="场馆名称" clearLabel="移除场馆名称" />
      </div>
    </div>
  );
});

const exhibits = ['山间晨雾', '海岸午后', '灯火入夜'];

const ReadingPreview = memo(function ReadingPreview() {
  const saved = useId();
  const booked = useId();

  useEffect(
    () => () => {
      // 同页复用全局通知容器，离页只清理此示例发出的两条通知。
      toast.dismiss(saved);
      toast.dismiss(booked);
    },
    [saved, booked],
  );

  function notify() {
    toast.success('展览已收藏', { id: saved, duration: 60000 });
    toast.success('讲解已预约', { id: booked, duration: 60000 });
  }

  return (
    <div className="lg-intl-reading">
      <GlassCarousel aria-label="展览导览" interval={4000}>
        <GlassCarouselSlides>
          {exhibits.map((title, index) => (
            <GlassCarouselItem key={title}>
              <strong className="lg-intl-slide" data-scene={index}>
                {title}
              </strong>
            </GlassCarouselItem>
          ))}
        </GlassCarouselSlides>
        <GlassCarouselControls />
      </GlassCarousel>
      <div>
        <h3>轮播与通知的读屏体验</h3>
        <p>
          用读屏软件查看轮播序号和播放按钮的名称。展开通知后切换语言，比较收起与清除按钮的名称。
        </p>
        <GlassButton className="lg-intl-notify" onClick={notify}>
          发送两条通知
        </GlassButton>
      </div>
    </div>
  );
});

export default function IntlPreview() {
  const [language, setLanguage] = useState('');
  const [error, setError] = useState(false);
  const version = useRef(0);
  const preview = useRef('');
  const catalog = useRef(null);

  useEffect(() => {
    let original = '';
    version.current += 1;
    const mounted = version.current;
    pending = pending.then(() => {
      if (mounted !== version.current) return;
      original = currentLanguage();
      catalog.current = readCatalog();
      setLanguage(original);
    });
    return () => {
      version.current += 1;
      const last = preview.current;
      if (!original || !last) return;
      const locales = catalog.current;
      pending = pending
        .then(async () => {
          // 宿主在预览期间主动改过语言时，保留其新选择。
          if (currentLanguage() === last) {
            await Intl.init({ currentLocale: original, locales }, true);
          }
        })
        .catch((reason) => console.error('还原示例语言失败', reason));
    };
  }, []);

  function select(event) {
    const next = event.target.value;
    if (!Object.hasOwn(dictionaries, next)) return;
    version.current += 1;
    const request = version.current;
    setLanguage(next);
    setError(false);
    pending = pending.then(async () => {
      if (request !== version.current) return;
      try {
        preview.current = next;
        await changeLanguage(next, catalog.current);
      } catch {
        if (request === version.current) {
          setLanguage(currentLanguage());
          setError(true);
        }
      }
    });
  }

  return (
    <>
      <section className="lg-intl">
        <header>
          <h2>组件国际化</h2>
          <label>
            组件语言
            <select
              aria-label="组件语言"
              value={language || 'zh_CN'}
              onChange={select}
              disabled={!language}
            >
              {language && !Object.hasOwn(languages, language) && (
                <option value={language}>宿主语言 · {language}</option>
              )}
              {Object.entries(languages).map(([code, name]) => (
                <option key={code} value={code}>
                  {name} · {code}
                </option>
              ))}
            </select>
          </label>
        </header>
        <p>
          调整滑块或输入文字，再切换语言。默认文案随 Adhere
          更新，场馆输入框指定的清除名称保持中文。离开本页后恢复原语言。
        </p>
        {error && <p role="alert">语言切换失败，请重试。</p>}
        <Fields />
        <ReadingPreview />
      </section>
      <DirectionPreview language={language} languages={languages} onLanguageChange={select} />
    </>
  );
}
