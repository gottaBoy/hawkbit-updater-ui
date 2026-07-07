import React, { useMemo } from 'react';
import { ColorPicker, type ColorPickerProps, theme, Tooltip } from 'antd';
import { AggregationColor } from 'antd/es/color-picker/color';

export type PresetColorPickerProps = Omit<ColorPickerProps, 'presets'>;

const RECOMMENDED_COLORS = [
    '#1677ff', // Blue (Primary)
    'var(--ant-color-success)', // Green (Success)
    'var(--ant-color-warning)', // Gold (Warning)
    '#f5222d', // Red (Error)
    '#722ed1', // Purple
    '#eb2f96', // Magenta
    '#13c2c2', // Cyan
    '#fa8c16', // Orange
];

export const PresetColorPicker: React.FC<PresetColorPickerProps> = ({ value, onChange, ...props }) => {
    const { token } = theme.useToken();

    const currentValue = useMemo(() => {
        if (value == null) return undefined;
        if (typeof value === 'string') return value;
        if (value instanceof AggregationColor) return value.toHexString();
        return undefined;
    }, [value]);

    const handlePresetClick = (colorHex: string) => {
        if (!onChange || colorHex.startsWith('var(')) return;
        const agg = new AggregationColor(colorHex);
        onChange(agg, agg.toCssString());
    };

    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {RECOMMENDED_COLORS.map((color) => {
                const isSelected = color.startsWith('var(')
                    ? false
                    : currentValue?.toLowerCase() === color.toLowerCase();
                return (
                    <Tooltip title={color} key={color}>
                        <div
                            onClick={() => handlePresetClick(color)}
                            style={{
                                width: 24,
                                height: 24,
                                borderRadius: 4,
                                backgroundColor: color,
                                cursor: color.startsWith('var(') ? 'default' : 'pointer',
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
                    value={value}
                    onChange={onChange}
                    format="hex"
                    {...props}
                />
            </div>
        </div>
    );
};
