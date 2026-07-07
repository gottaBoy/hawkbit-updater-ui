/**
 * Re-export antd Table column types (includes `sorter`, filters, etc.).
 * Central import path — avoids pulling from @rc-component/table alone (missing antd fields).
 */
export type { ColumnGroupType, ColumnType, ColumnsType } from 'antd/es/table';
