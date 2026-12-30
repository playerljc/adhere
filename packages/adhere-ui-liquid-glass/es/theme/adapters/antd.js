import { ConfigProvider, theme } from 'antd';
import { useContext, useMemo } from 'react';
import { inferMode } from "./mode.js";
const defaults = theme.getDesignToken();
export function useAntdDirection() {
    return useContext(ConfigProvider.ConfigContext).direction;
}
// 不复制已按宿主主色生成的色阶。由最终生效的 Liquid Glass 主色重新派生。
const shared = [
    'colorPrimary',
    'colorInfo',
    'colorSuccess',
    'colorWarning',
    'colorError',
    'colorTextBase',
    'colorBgBase',
    'colorText',
    'colorTextSecondary',
    'colorTextTertiary',
    'colorTextQuaternary',
    'colorTextPlaceholder',
    'colorTextDisabled',
    'colorTextLightSolid',
    'colorBgContainer',
    'colorBgContainerDisabled',
    'colorBgElevated',
    'colorBgLayout',
    'colorBgMask',
    'colorBorder',
    'colorBorderSecondary',
    'colorSplit',
    'colorFill',
    'colorFillSecondary',
    'colorFillTertiary',
    'colorFillQuaternary',
    'colorLink',
    'colorLinkHover',
    'colorLinkActive',
    'fontFamily',
    'fontSize',
    'fontSizeSM',
    'fontSizeLG',
    'fontSizeXL',
    'fontWeightStrong',
    'lineHeight',
    'controlHeight',
    'controlHeightSM',
    'controlHeightXS',
    'controlHeightLG',
    'sizeUnit',
    'sizeStep',
    'sizeXXS',
    'sizeXS',
    'sizeSM',
    'sizeMD',
    'sizeLG',
    'sizeXL',
    'sizeXXL',
    'padding',
    'paddingXXS',
    'paddingXS',
    'paddingSM',
    'paddingMD',
    'paddingLG',
    'paddingXL',
    'margin',
    'marginXXS',
    'marginXS',
    'marginSM',
    'marginMD',
    'marginLG',
    'marginXL',
    'marginXXL',
    'borderRadius',
    'borderRadiusXS',
    'borderRadiusSM',
    'borderRadiusLG',
    'lineWidth',
    'lineType',
    'controlOutline',
    'controlOutlineWidth',
    'boxShadow',
    'boxShadowSecondary',
    'zIndexPopupBase',
    'motion',
    'motionUnit',
    'motionBase',
    'motionEaseInOut',
    'motionDurationFast',
    'motionDurationMid',
    'motionDurationSlow',
];
export function useAntdTokens() {
    const { token } = theme.useToken();
    return useMemo(() => {
        const values = {};
        for (const key of shared) {
            if (token[key] != null && token[key] !== defaults[key]) {
                Object.assign(values, { [key]: token[key] });
            }
        }
        if (values.colorBgBase || values.colorBgContainer || values.colorText || values.colorTextBase) {
            const mode = inferMode(token.colorBgContainer, token.colorText);
            if (mode)
                values.mode = mode;
        }
        return values;
    }, [token]);
}
