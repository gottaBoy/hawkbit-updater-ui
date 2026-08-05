import React from 'react';
import { Modal } from 'antd';
import type { ModalProps } from 'antd';
import styled from 'styled-components';

const StyledModal = styled(Modal)`
    .ant-modal-container {
        border-radius: var(--ant-border-radius-lg, 8px);
        background: var(--ant-color-bg-elevated);
        backdrop-filter: none;
        overflow: hidden;
    }

    .ant-modal-header {
        padding: var(--ant-padding-lg, 20px);
        margin: 0;
        border-bottom: 1px solid var(--ant-color-border-secondary);
    }

    .ant-modal-body {
        padding: var(--ant-padding-lg, 20px);
    }

    .ant-modal-footer {
        padding: var(--ant-padding-lg, 20px);
        border-top: 1px solid var(--ant-color-border-secondary);
    }
`;

export const StandardModal: React.FC<ModalProps> = ({
    forceRender,
    destroyOnHidden: _destroyOnHidden,
    ...props
}) => {
    // forceRender + destroyOnHidden=false keeps Form elements mounted,
    // preventing "useForm instance not connected" warnings.
    return (
        <StyledModal
            forceRender={forceRender ?? true}
            destroyOnHidden={false}
            {...props}
        />
    );
};

export default StandardModal;
