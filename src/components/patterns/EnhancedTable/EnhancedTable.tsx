import React, { useRef, useEffect, useState } from 'react';
import { Table, Spin } from 'antd';
import { useMessage } from '@/hooks/useMessage';
import { useTranslation } from 'react-i18next';
import type { TableProps } from 'antd';
import styled from 'styled-components';
import type { ToolbarAction } from './SelectionToolbar';
import { TABLE_COLUMN_WIDTH } from '@/constants/table';

// Constants for magic numbers
const INFINITE_SCROLL_THRESHOLD = 50;
const HEADER_HEIGHT = 35;
const PAGINATION_HEIGHT = 48;
const FOOTER_HEIGHT = 55;
const MIN_TABLE_HEIGHT = 100;
const CONTAINER_PADDING = 8;
const END_MESSAGE_COOLDOWN_MS = 2000;

const TableContainer = styled.div`
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .ant-table-thead > tr > th {
font-size: 12px;
        font-weight: 600;
        white-space: nowrap;
        word-break: keep-all;
    }

    .ant-table-column-title,
    .ant-table-cell-content,
    .ant-typography-ellipsis-single-line {
        min-width: 0;
    }

    .ant-table-column-title {
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .ant-table-cell-fix-right-first::after,
    .ant-table-cell-fix-right-last::after {
        box-shadow: inset -8px 0 8px -8px rgb(0 0 0 / 12%);
    }

    /* Keep frequent table interactions quiet and stable. */
    .ant-table-tbody > tr {
        transition: background-color 0.15s ease;

        &:hover > td {
            background-color: var(--ant-color-fill-quaternary);
        }

        /* Show checkbox on hover - using 0.5 for better accessibility */
        .ant-table-selection-column .ant-checkbox-wrapper {
            opacity: 0.5;
            transition: opacity 0.15s ease;
        }

        &:hover .ant-table-selection-column .ant-checkbox-wrapper,
        &.ant-table-row-selected .ant-table-selection-column .ant-checkbox-wrapper {
            opacity: 1;
        }
    }

    /* Action cell hover effects */
    .hover-action-cell {
        opacity: 0;
        transition: opacity 0.15s ease;
    }

    .ant-table-tbody > tr:hover .hover-action-cell {
        opacity: 1;
    }

    @media (max-width: 768px), (hover: none), (pointer: coarse) {
        .hover-action-cell {
            opacity: 1;
        }
    }

    /* Always visible action cell (for edit/delete/view) */
    .action-cell {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    /* Table wrapper takes remaining space but allows scroll */
    .ant-table-wrapper {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
    }

    .ant-table-container {
        overflow: hidden;
        border: 1px solid var(--ant-color-border-secondary);
        border-radius: var(--ant-border-radius-lg, 8px);
    }

    .ant-table {
        flex: 1;
        min-height: 0;
    }

    /* Ant Design's internal scroll container */
    .ant-table-body {
        flex: 1;
        
        /* Custom scrollbar styling for better visibility */
        &::-webkit-scrollbar {
            width: 8px;
            height: 8px;
        }

        &::-webkit-scrollbar-track {
            background: transparent;
        }

        &::-webkit-scrollbar-thumb {
            background: var(--ant-color-border, #d9d9d9);
            border-radius: 4px;
            border: 2px solid transparent;
            background-clip: content-box;
            
            &:hover {
                background: var(--ant-color-primary-border, #91caff);
            }

            &:active {
                background: var(--ant-color-primary, #1677ff);
            }
        }

        /* Firefox scrollbar styling */
        scrollbar-width: thin;
        scrollbar-color: var(--ant-color-border, #d9d9d9) transparent;
    }

    /* Compact select dropdowns in cells */
    .ant-select-selector {
        font-size: 13px;
    }

    /* Editable cell styling */
    .editable-cell {
        cursor: pointer;
        padding: 2px 4px;
        border-radius: 4px;
        transition: background-color 0.15s ease;

        &:hover {
            background-color: var(--ant-color-fill-quaternary, #f5f5f5);
        }
    }

    > .enhanced-table-spin,
    > .enhanced-table-spin > .ant-spin-container {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
    }
`;


export interface EnhancedTableProps<T> extends Omit<TableProps<T>, 'rowSelection'> {
    /** Selection toolbar actions */
    selectionActions?: ToolbarAction[];
    /** Whether to calculate scroll.y from the container size */
    autoScrollHeight?: boolean;
    /** Selected row keys */
    selectedRowKeys?: React.Key[];
    /** Callback when selection changes */
    onSelectionChange?: (keys: React.Key[], rows: T[]) => void;
    /** Row key field */
    rowKeyField?: string;
    /** Infinite scroll: Callback to fetch next page */
    onFetchNextPage?: () => void;
    /** Infinite scroll: Whether there are more pages to fetch */
    hasNextPage?: boolean;
    /** Infinite scroll: Whether the next page is currently being fetched */
    isFetchingNextPage?: boolean;
    /** Callback when column filters/sorters change */
    onTableChange?: TableProps<T>['onChange'];
    /** Total items matching current filter (for "Select all matching" feature) */
    totalItems?: number;
    /** Callback to select all items matching current filter */
    onSelectAllMatching?: () => void;
    /** Whether all items matching filter are selected */
    isAllMatchingSelected?: boolean;
}

export function EnhancedTable<T extends object>({
    selectionActions: _selectionActions = [],
    autoScrollHeight = true,
    selectedRowKeys = [],
    onSelectionChange,
    rowKeyField = 'id',
    onFetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    onTableChange,
    totalItems,
    onSelectAllMatching,
    isAllMatchingSelected,
    loading,
    ...tableProps
}: EnhancedTableProps<T>) {
   const { t } = useTranslation('common');
    const message = useMessage();
    const containerRef = useRef<HTMLDivElement>(null);
    const [scrollY, setScrollY] = useState<number | undefined>(undefined);
    const endMessageCooldownRef = useRef(false);

    const isLoading = typeof loading === 'object' ? loading.spinning : loading;

    // Handle infinite scroll
    useEffect(() => {
        if (!onFetchNextPage || !hasNextPage || isFetchingNextPage) return;

        const tableBody = containerRef.current?.querySelector('.ant-table-body');
        if (!tableBody) return;

        const handleScroll = (e: Event) => {
            const target = e.target as HTMLElement;
            const scrollBottom = target.scrollHeight - target.scrollTop - target.clientHeight;

            // Trigger fetch when near bottom
            if (scrollBottom < INFINITE_SCROLL_THRESHOLD) {
                if (onFetchNextPage && hasNextPage && !isFetchingNextPage) {
                    onFetchNextPage();
                } else if (!hasNextPage && !isFetchingNextPage && (tableProps.dataSource?.length ?? 0) > 0) {
                    // Show "End of List" message as a toast notification
                    if (!endMessageCooldownRef.current) {
                        message.info(t('messages.noMoreData', 'End of List'));
                        endMessageCooldownRef.current = true;
                        // specific debounce time to prevent spamming
                        setTimeout(() => {
                            endMessageCooldownRef.current = false;
                        }, END_MESSAGE_COOLDOWN_MS);
                    }
                }
            }
        };

        tableBody.addEventListener('scroll', handleScroll);
        return () => {
            tableBody.removeEventListener('scroll', handleScroll);
        };
    }, [onFetchNextPage, hasNextPage, isFetchingNextPage, tableProps.dataSource?.length, t]);

    useEffect(() => {
        if (!autoScrollHeight || tableProps.scroll?.y !== undefined) {
            setScrollY(undefined);
            return;
        }

        const calculateScrollHeight = () => {
            if (containerRef.current) {
                const containerHeight = containerRef.current.offsetHeight;
                // Calculate available space for table body
                const paginationHeight = tableProps.pagination !== false ? PAGINATION_HEIGHT : 0;
                const showFooter = isFetchingNextPage;
                const footerHeight = showFooter ? FOOTER_HEIGHT : 0;

                // Subtract heights of other elements to find available space for table body
                const calculatedHeight = containerHeight - paginationHeight - HEADER_HEIGHT - footerHeight - CONTAINER_PADDING;
                setScrollY(calculatedHeight > MIN_TABLE_HEIGHT ? calculatedHeight : undefined);
            }
        };

        // Use ResizeObserver for more reliable container size tracking
        const observer = new ResizeObserver(() => {
            calculateScrollHeight();
        });

        if (containerRef.current) {
            observer.observe(containerRef.current);
        }

        // Initial calculation
        calculateScrollHeight();

        return () => {
            observer.disconnect();
        };
    }, [
        autoScrollHeight,
        selectedRowKeys.length,
        tableProps.pagination,
        tableProps.dataSource?.length,
        tableProps.scroll?.y,
        hasNextPage,
        isFetchingNextPage,
    ]);

    useEffect(() => {
        // Handle selection clear if needed, but usually handled by parent now
    }, [selectedRowKeys.length]);

    const rowSelection: TableProps<T>['rowSelection'] = onSelectionChange
        ? {
            selectedRowKeys,
            onChange: (keys, rows) => onSelectionChange(keys, rows),
            columnWidth: TABLE_COLUMN_WIDTH.selection,
        }
        : undefined;

    const configuredScrollX = tableProps.scroll?.x ?? 'max-content';
    const measuredColumnsWidth = (tableProps.columns || []).reduce((total, column) => {
        return total + (typeof column.width === 'number' ? column.width : 0);
    }, onSelectionChange ? TABLE_COLUMN_WIDTH.selection : 0);

    // Ant Design needs a numeric x value to keep fixed columns pinned on narrow viewports.
    const resolvedScrollX = configuredScrollX === 'max-content' && measuredColumnsWidth > 0
        ? measuredColumnsWidth
        : configuredScrollX;

    // Merge calculated scroll.y with user-provided scroll settings
    const scroll = {
        ...(scrollY && { y: scrollY }),
        ...tableProps.scroll,
        x: resolvedScrollX,
    };

    const handleTableChange: TableProps<T>['onChange'] = (pagination, filters, sorter, extra) => {
        onTableChange?.(pagination, filters, sorter, extra);
        tableProps.onChange?.(pagination, filters, sorter, extra);
    };

    return (
        <TableContainer 
            ref={containerRef}
            role="region"
            aria-label={t('accessibility.dataTable')}
        >
            <Spin spinning={!!isLoading} size="large" classNames={{ root: 'enhanced-table-spin' }}>
                {selectedRowKeys.length > 0 && totalItems !== undefined && totalItems > selectedRowKeys.length && !isAllMatchingSelected && onSelectAllMatching && (
                    <div 
                        role="status"
                        aria-live="polite"
                        style={{
                            padding: '8px 16px',
                            background: 'var(--ant-color-primary-bg)',
                            borderBottom: '1px solid var(--ant-color-primary-border)',
                            textAlign: 'center',
                            fontSize: '13px',
                            animation: 'fadeIn 0.2s ease-out'
                        }}
                    >
                        {t('selection.allPageSelected', { count: selectedRowKeys.length })}{' '}
                        <a 
                            href="#"
                            onClick={(e) => { e.preventDefault(); onSelectAllMatching(); }} 
                            style={{ fontWeight: 600, textDecoration: 'underline' }}
                            role="button"
                            aria-label={t('selection.selectAllMatching', { count: totalItems })}
                        >
                            {t('selection.selectAllMatching', { count: totalItems })}
                        </a>
                    </div>
                )}
                {isAllMatchingSelected && (
                    <div 
                        role="status"
                        aria-live="polite"
                        style={{
                            padding: '8px 16px',
                            background: 'var(--ant-color-info-bg)',
                            borderBottom: '1px solid var(--ant-color-info-border)',
                            textAlign: 'center',
                            fontSize: '13px',
                        }}
                    >
                        {t('selection.allMatchingSelected', { count: totalItems })}{' '}
                        <a 
                            href="#"
                            onClick={(e) => { e.preventDefault(); onSelectionChange?.([], []); }} 
                            style={{ fontWeight: 600 }}
                            role="button"
                            aria-label={t('selection.clearSelection')}
                        >
                            {t('selection.clearSelection')}
                        </a>
                    </div>
                )}
                <Table<T>
                    {...tableProps}
                    rowSelection={rowSelection}
                    rowKey={(tableProps.rowKey as string) || rowKeyField}
                    size="small"
                    scroll={scroll}
                    sticky
                    onChange={handleTableChange}
                    footer={
                        isFetchingNextPage
                            ? () => (
                                <div style={{ textAlign: 'center', padding: '12px' }}>
                                    <Spin size="small" />
                                </div>
                            )
                            : undefined
                    }
                />
            </Spin>
        </TableContainer>
    );
}

export default EnhancedTable;
