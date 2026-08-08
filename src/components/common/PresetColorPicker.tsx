import React, { useMemo } from 'react';
import { ColorPicker, type ColorPickerProps, theme, Tooltip } from 'antd';
import { AggregationColor } from 'antd/es/color-picker/color';

export type PresetColorPickerProps = Omit<ColorPickerProps, 'presets'>;

const CSS_VARIABLE_PATTERN = /^var\(\s*(--[\w-]+)(?:\s*,\s*([^)]+))?\s*\)$/;

export const PresetColorPicker: React.FC<PresetColorPickerProps> = ({ value, onChange, ...props }) => {
    const { token } = theme.useToken();

    const recommendedColors = useMemo(() => [
        token.colorPrimary,
        token.colorSuccess,
        token.colorWarning,
        token.colorError,
        '#722ed1',
        '#eb2f96',
        '#13c2c2',
        '#fa8c16',
    ], [token.colorError, token.colorPrimary, token.colorSuccess, token.colorWarning]);

    const currentValue = useMemo(() => {
        if (value == null) return undefined;
        if (typeof value === 'string') {
            const match = value.match(CSS_VARIABLE_PATTERN);
            if (!match) return value;

            const semanticColors: Record<string, string> = {
                '--ant-color-primary': token.colorPrimary,
                '--ant-color-success': token.colorSuccess,
                '--ant-color-warning': token.colorWarning,
                '--ant-color-error': token.colorError,
                '--ant-color-info': token.colorInfo,
            };

            return semanticColors[match[1]] || match[2]?.trim() || value;
        }
        if (value instanceof AggregationColor) return value.toHexString();
        return undefined;
    }, [
        token.colorError,
        token.colorInfo,
        token.colorPrimary,
        token.colorSuccess,
        token.colorWarning,
        value,
    ]);

    const handlePresetClick = (colorHex: string) => {
        if (!onChange) return;
        const agg = new AggregationColor(colorHex);
        onChange(agg, agg.toCssString());
    };

    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {recommendedColors.map((color) => {
                const isSelected = currentValue?.toLowerCase() === color.toLowerCase();
                return (
                    <Tooltip title={color} key={color}>
                        <div
                            onClick={() => handlePresetClick(color)}
                            style={{
                                width: 24,
                                height: 24,
                                borderRadius: 4,
                                backgroundColor: color,
                                cursor: onChange ? 'pointer' : 'default',
                                border: isSelected
                                    ? `2px solid ${token.colorPrimary}`
                                    : `1px solid ${token.colorSplit}`,
                                boxShadow: isSelected
                                    ? `0 0 0 2px ${token.colorBgContainer}`
                                    : undefined,
                                transition: 'all 0.2s',
                                transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                            }}
                        />
                    </Tooltip>
                );
            })}
            <div style={{ paddingLeft: 8, borderLeft: `1px solid ${token.colorSplit}` }}>
                <ColorPicker
                    value={currentValue}
                    onChange={onChange}
                    format="hex"
                    {...props}
                />
            </div>
        </div>
    );
};
