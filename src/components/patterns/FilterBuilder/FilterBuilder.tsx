import React, { useState, useCallback } from 'react';
import { Button, Popover, Divider, Space, Input } from 'antd';
import { PlusOutlined, ClearOutlined, ReloadOutlined, SearchOutlined, CloseOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { FilterChip } from './FilterChip';
import { FilterCondition, type FilterField, type FilterConditionValue } from './FilterCondition';
import { SavedFilterDropdown } from './SavedFilterDropdown';
import { ColumnCustomizer, type ColumnOption } from './ColumnCustomizer';
import { type ToolbarAction } from '../EnhancedTable/SelectionToolbar';
import {
    SelectionBarContainer as SelectionBar,
    SelectionBarText as SelectionText,
    SelectionBarDivider as SelectionDot,
    SelectionActionButton as StyledActionButton,
    SelectionCloseButton as CloseButton
} from '../../shared/SelectionStyles';

const Container = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
    container-type: inline-size;
`;

const HeaderRow = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 12px;
    width: 100%;

    @container (max-width: 900px) {
        grid-template-columns: 1fr;
    }
`;

const FiltersSection = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    min-width: 0;
    width: 100%;

    .ant-divider-vertical {
        height: 16px;
        margin-inline: 2px;
    }

    @media (max-width: 640px) {
        gap: 6px;
    }
`;

const ActionsSection = styled.div`
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    flex-wrap: wrap;
    min-width: 0;
    min-height: 32px;
    justify-self: end;

    > * {
        flex: 0 0 auto;
    }

    @container (max-width: 900px) {
        width: 100%;
        justify-content: flex-start;
        justify-self: stretch;
        padding-top: 8px;
        border-top: 1px solid var(--ant-color-border-secondary);
    }

    @media (max-width: 640px) {
        gap: 6px;
    }
`;

const ChipsContainer = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    min-width: 0;

    @media (max-width: 640px) {
        flex-wrap: nowrap;
        max-width: 100%;
        overflow-x: auto;
        scrollbar-width: thin;
    }
`;

const AddFilterButton = styled(Button)`
    &.ant-btn {
        border-radius: 6px;
        border-style: dashed;
        border-color: var(--ant-color-primary);
        color: var(--ant-color-primary);
        font-weight: 500;
        font-size: 13px;
        height: 32px;
        padding: 4px 12px;
        transition: color var(--transition-fast) ease,
            border-color var(--transition-fast) ease,
            background-color var(--transition-fast) ease;

        &:hover {
            border-style: solid;
            background: rgba(var(--color-primary-rgb), 0.08);
        }
    }
`;

const SearchInput = styled(Input)`
    &.ant-input-affix-wrapper {
        flex: 0 1 320px;
        width: clamp(220px, 28vw, 360px);
        min-width: 220px;
        max-width: 360px;
        height: 32px;
        border-radius: 6px;
        background: var(--bg-container);
        border: 1px solid var(--border-color);
        transition: border-color var(--transition-fast) ease,
            box-shadow var(--transition-fast) ease;
        font-size: 14px;

        .ant-input-prefix {
            margin-inline-end: 8px;
        }

        .ant-input::placeholder {
            color: var(--ant-color-text-tertiary);
            opacity: 1;
        }

        .ant-input-clear-icon {
            color: var(--ant-color-text-tertiary);
        }

        &:hover, &:focus-within {
            border-color: var(--ant-color-primary);
            box-shadow: 0 0 0 2px rgba(var(--color-primary-rgb), 0.1);
        }
    }

    @media (max-width: 640px) {
        &&.ant-input-affix-wrapper {
            flex: 1 1 180px;
            width: auto;
            max-width: none;
            min-width: 160px;
        }
    }
`;

const RefreshButton = styled(Button)`
    && {
        width: 32px;
        height: 32px;
        padding: 0;
    }
`;

const PrimaryActionButton = styled(Button)`
    && {
        height: 32px;
        padding-inline: 12px;
        font-size: 13px;
        font-weight: 600;
    }
`;



export interface FilterValue {
    id: string;
    field: string;
    fieldLabel: string;
    operator: string;
    operatorLabel: string;
    value: string | number | boolean;
    displayValue: string;
}

export interface SelectionInfo {
    count: number;
    actions: ToolbarAction[];
    onClear: () => void;
    label?: string;
}

export interface FilterBuilderProps {
    fields: FilterField[];
    filters: FilterValue[];
    onFiltersChange: (filters: FilterValue[]) => void;
    onRefresh?: () => void;
    onAdd?: () => void;
    canAdd?: boolean;
    addLabel?: string;
    loading?: boolean;
    extra?: React.ReactNode;
    onApplySavedFilter?: (query: string, name?: string) => void;
    onManageSavedFilters?: () => void;
    buildQuery?: (filters: FilterValue[]) => string;

    columns?: ColumnOption[];
    visibleColumns?: string[];
    onVisibilityChange?: (columns: string[]) => void;

    // Global Search
    searchValue?: string;
    onSearchChange?: (value: string) => void;
    searchPlaceholder?: string;
    hideSearchInput?: boolean;

    // Selection integration
    selection?: SelectionInfo;
}

export const FilterBuilder: React.FC<FilterBuilderProps> = ({
    fields,
    filters,
    onFiltersChange,
    onRefresh,
    onAdd,
    canAdd = true,
    addLabel,
    loading = false,
    extra,
    onApplySavedFilter,
    onManageSavedFilters,
    columns,
    visibleColumns,
    onVisibilityChange,
    selection,
    searchValue,
    onSearchChange,
    searchPlaceholder,
    hideSearchInput = false,
}) => {
    const { t } = useTranslation('common');
    const [conditionOpen, setConditionOpen] = useState(false);

    const operatorLabels: Record<string, string> = React.useMemo(() => ({
        'equals': t('filter.operators.equals', { defaultValue: '=' }),
        'notEquals': t('filter.operators.notEquals', { defaultValue: '≠' }),
        'greaterThan': t('filter.operators.gt', { defaultValue: '>' }),
        'greaterThanOrEquals': t('filter.operators.gte', { defaultValue: '≥' }),
        'lessThan': t('filter.operators.lt', { defaultValue: '<' }),
        'lessThanOrEquals': t('filter.operators.lte', { defaultValue: '≤' }),
        'contains': t('filter.contains', { defaultValue: 'contains' }),
        'startsWith': t('filter.startsWith', { defaultValue: 'starts with' }),
        'endsWith': t('filter.endsWith', { defaultValue: 'ends with' }),
        'before': t('filter.before', { defaultValue: 'before' }),
        'after': t('filter.after', { defaultValue: 'after' }),
    }), [t]);

    const handleAddFilter = useCallback((condition: FilterConditionValue) => {
        const field = fields.find(f => f.key === condition.field);
        if (!field || condition.value === null) return;

        let displayValue = String(condition.value);
        if (field.type === 'select' && field.options) {
            const option = field.options.find(o => o.value === condition.value);
            displayValue = option?.label || displayValue;
        } else if (field.type === 'boolean') {
            displayValue = condition.value === 'true' || condition.value === true ? t('yes') : t('no');
        }

        const newFilter: FilterValue = {
            id: `${condition.field}-${Date.now()}`,
            field: condition.field,
            fieldLabel: field.label,
            operator: condition.operator,
            operatorLabel: operatorLabels[condition.operator] || condition.operator,
            value: condition.value,
            displayValue,
        };

        const nextFilters = [...filters, newFilter];
        onFiltersChange(nextFilters);
        setConditionOpen(false);
    }, [fields, filters, onFiltersChange, operatorLabels, t]);

    const handleRemoveFilter = useCallback((id: string) => {
        const nextFilters = filters.filter(f => f.id !== id);
        onFiltersChange(nextFilters);
    }, [filters, onFiltersChange]);

    const handleClearAll = useCallback(() => {
        onFiltersChange([]);
    }, [onFiltersChange]);


    return (
        <Container role="search" aria-label={t('accessibility.filterSearch')}>
            <HeaderRow>
                <FiltersSection>
                    <Popover
                        content={
                            <FilterCondition
                                fields={fields}
                                onApply={handleAddFilter}
                            />
                        }
                        trigger="click"
                        open={conditionOpen}
                        onOpenChange={setConditionOpen}
                        placement="bottomLeft"
                    >
                        <AddFilterButton
                            icon={<PlusOutlined />}
                            size="small"
                            type="default"
                        >
                            {t('filter.addFilter')}
                        </AddFilterButton>
                    </Popover>

                    {onApplySavedFilter && (
                        <SavedFilterDropdown
                            onApply={(f) => onApplySavedFilter(f.query || '', f.name)}
                            onManageClick={onManageSavedFilters}
                        />
                    )}


                    {!hideSearchInput && (
                        <SearchInput
                            placeholder={searchPlaceholder || t('actions.search')}
                            aria-label={searchPlaceholder || t('actions.search')}
                            prefix={<SearchOutlined style={{ color: 'var(--text-tertiary)' }} />}
                            size="small"
                            allowClear
                            value={searchValue}
                            onChange={(e) => onSearchChange?.(e.target.value)}
                        />
                    )}

                    {!hideSearchInput && filters.length > 0 && (
                        <Divider orientation="vertical" style={{ height: 16 }} />
                    )}

                    {filters.length > 0 && (
                        <>
                            <ChipsContainer>
                                {filters.map((filter) => (
                                    <FilterChip
                                        key={filter.id}
                                        field={filter.fieldLabel}
                                        operator={filter.operatorLabel}
                                        value={filter.displayValue}
                                        onRemove={() => handleRemoveFilter(filter.id)}
                                    />
                                ))}
                            </ChipsContainer>
                            <Button
                                type="text"
                                size="small"
                                icon={<ClearOutlined />}
                                onClick={handleClearAll}
                                style={{ fontSize: 'var(--ant-font-size-sm)', height: 32 }}
                            >
                                {t('filter.clear')}
                            </Button>
                        </>
                    )}
                </FiltersSection>

                <ActionsSection>
                    {extra}
                    {columns && visibleColumns && onVisibilityChange && (
                        <ColumnCustomizer
                            t={t}
                            columns={columns}
                            visibleColumns={visibleColumns}
                            onVisibilityChange={onVisibilityChange}
                        />
                    )}
                    {onRefresh && (
                        <RefreshButton
                            icon={<ReloadOutlined style={{ fontSize: 13 }} />}
                            onClick={onRefresh}
                            loading={loading}
                            aria-label={t('actions.refresh')}
                            title={t('actions.refresh')}
                            size="small"
                        />
                    )}
                    {onAdd && canAdd && (
                        <PrimaryActionButton
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={onAdd}
                            size="small"
                        >
                            {addLabel || t('actions.add')}
                        </PrimaryActionButton>
                    )}
                </ActionsSection>
            </HeaderRow>
            {selection && selection.count > 0 && (
                <SelectionBar>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <SelectionText>
                            {selection.count} {selection.label || t('filter.selected')}
                        </SelectionText>
                        <SelectionDot orientation="vertical" />
                        <Space size="middle">
                            {selection.actions.map(action => (
                                <StyledActionButton
                                    key={action.key}
                                    size="middle"
                                    type={action.danger ? 'primary' : 'default'}
                                    danger={action.danger}
                                    icon={action.icon}
                                    onClick={action.onClick}
                                    disabled={action.disabled}
                                >
                                    {action.label}
                                </StyledActionButton>
                            ))}
                        </Space>
                    </div>
                    <CloseButton
                        type="text"
                        size="middle"
                        icon={<CloseOutlined />}
                        onClick={selection.onClear}
                    />
                </SelectionBar>
            )}
        </Container>
    );
};

export default FilterBuilder;
