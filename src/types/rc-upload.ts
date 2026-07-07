import type { UploadProps } from 'antd';

/** Upload file argument type (formerly from antd/rc-upload deep paths). */
export type RcFile = Parameters<NonNullable<UploadProps['beforeUpload']>>[0];
