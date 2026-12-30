import AdhereIntl from '@baifendian/adhere-util-intl';
export declare const service: {
    init({ prefix, currentLocale, mainLanguage, locales, ...rest }: import("@baifendian/adhere-util-intl").InitConfig, reload?: boolean): Promise<void>;
    subscribe(listener: () => void): () => void;
    getRevision(): number;
    isInit(): boolean;
    v(key: string, variables?: import("@baifendian/adhere-util-intl").Variables | null): string;
    vHtml(key: string, options?: import("@baifendian/adhere-util-intl").HtmlOptions | null): import("react-intl-universal").ReactIntlUniversalHTMLMessage;
    get(key: string, variables?: import("@baifendian/adhere-util-intl").Variables | null): string;
    getHTML(key: string, options?: import("@baifendian/adhere-util-intl").HtmlOptions | null): import("react-intl-universal").ReactIntlUniversalHTMLMessage;
    formatMessage(options: import("react-intl-universal").ReactIntlUniversalMessageDescriptor, variables?: import("@baifendian/adhere-util-intl").Variables | null): string;
    formatHTMLMessage(options: import("react-intl-universal").ReactIntlUniversalMessageDescriptor, variables?: import("@baifendian/adhere-util-intl").Variables | null): string | import("react").ReactElement;
    getInitOptions(): any;
    load(locales: Record<string, any>): void;
    getLocal(prefix: string | undefined, data: string[]): import("@baifendian/adhere-util-intl").ProcessedLocale;
    _reset(): void;
};
/** The host initializes the shared catalog. A reload also updates portals and memoized children. */
export declare function useIntl(): Pick<typeof AdhereIntl, 'get'>;
