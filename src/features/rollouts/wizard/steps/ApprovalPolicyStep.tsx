import { Alert, Descriptions, Form, InputNumber, Table, Tag, Typography } from 'antd';
import type { FormInstance } from 'antd';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import type { PagedListMgmtTarget } from '@/api/generated/model';
import type { WizardFormData } from '../hooks/useRolloutWizardState';
import { ReleaseNotesPreview, WizardCard } from '../components/WizardLayout';
import { TABLE_COLUMN_WIDTH, TABLE_SCROLL_X } from '@/constants/table';

const { Text, Title } = Typography;

const GroupSettingsGrid = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: var(--ant-margin-lg, 24px);

    @media (max-width: 640px) {
        grid-template-columns: 1fr;
        gap: 0;
    }
`;

const GroupPreview = styled.div`
    padding-top: 30px;

    @media (max-width: 640px) {
        padding: 0 0 var(--ant-padding, 16px);
    }
`;

const ImpactSummary = styled.div`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin-bottom: var(--ant-margin, 16px);
    border: 1px solid var(--ant-color-border-secondary);
    border-radius: var(--ant-border-radius, 8px);
    overflow: hidden;

    @media (max-width: 640px) {
        grid-template-columns: 1fr;
    }
`;

const ImpactMetric = styled.div`
    min-width: 0;
    padding: var(--ant-padding, 16px);
    border-right: 1px solid var(--ant-color-border-secondary);

    &:last-child {
        border-right: 0;
    }

    @media (max-width: 640px) {
        border-right: 0;
        border-bottom: 1px solid var(--ant-color-border-secondary);

        &:last-child {
            border-bottom: 0;
        }
    }
`;

const ImpactValue = styled.div`
    margin-top: 2px;
    color: var(--ant-color-text);
    font-size: 1.5rem;
    line-height: 1.2;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
`;

const FilterCode = styled.code`
    display: inline-block;
    max-width: 100%;
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--ant-color-fill-quaternary);
    overflow-wrap: anywhere;
`;

const PreviewSection = styled.div`
    margin-top: var(--ant-margin-lg, 24px);
`;

type ApprovalPolicyStepProps = {
    form: FormInstance<WizardFormData>;
    formData: WizardFormData;
    amountGroupsValue?: number;
    targetsTotal: number;
    isModal?: boolean;
};

type ReviewStepProps = {
    formData: WizardFormData;
    targetsData?: PagedListMgmtTarget;
    isLoadingTargets: boolean;
    isModal?: boolean;
};

export const ApprovalPolicyStep = ({
    form,
    formData,
    amountGroupsValue,
    targetsTotal,
    isModal,
}: ApprovalPolicyStepProps) => {
    const { t } = useTranslation(['rollouts']);
    const amountGroups = Math.max(1, amountGroupsValue || formData.amountGroups);

    const groupSize = Math.floor(targetsTotal / amountGroups);
    const remainder = targetsTotal % amountGroups;

    return (
        <WizardCard title={t('wizard.groupSettings.title')} $isModal={isModal}>
            <Form
                form={form}
                layout="vertical"
                initialValues={{
                    amountGroups: formData.amountGroups,
                    successThreshold: formData.successThreshold,
                    errorThreshold: formData.errorThreshold,
                }}
            >
                <GroupSettingsGrid>
                    <Form.Item name="amountGroups" label={t('wizard.groupSettings.amountGroups')} rules={[{ required: true }]}>
                        <InputNumber min={1} max={100} style={{ width: '100%' }} />
                    </Form.Item>
                    <GroupPreview>
                        <Text type="secondary">
                            {t('wizard.groupSettings.preview', {
                                count: amountGroups,
                                size: groupSize,
                            })}
                        </Text>
                    </GroupPreview>
                </GroupSettingsGrid>

                <Alert
                    title={t('wizard.groupSettings.distributionHint', {
                        count: amountGroups,
                        exact: amountGroups - remainder,
                        size: groupSize,
                        extraCount: remainder,
                        extraSize: groupSize + (remainder > 0 ? 1 : 0),
                    })}
                    type="info"
                    showIcon
                    style={{ marginBottom: 16 }}
                />

                <Form.Item name="successThreshold" label={t('wizard.groupSettings.successThreshold')} rules={[{ required: true }]}>
                    <InputNumber<number>
                        min={0}
                        max={100}
                        formatter={value => `${value}%`}
                        parser={value => value?.replace('%', '') as unknown as number}
                        style={{ width: '100%' }}
                    />
                </Form.Item>
                <Form.Item name="errorThreshold" label={t('wizard.groupSettings.errorThreshold')} rules={[{ required: true }]}>
                    <InputNumber<number>
                        min={0}
                        max={100}
                        formatter={value => `${value}%`}
                        parser={value => value?.replace('%', '') as unknown as number}
                        style={{ width: '100%' }}
                    />
                </Form.Item>
            </Form>
        </WizardCard>
    );
};

export const ReviewStep = ({ formData, targetsData, isLoadingTargets, isModal }: ReviewStepProps) => {
    const { t } = useTranslation(['rollouts']);
    const targetCount = targetsData?.total || 0;
    const groupCount = Math.max(1, formData.amountGroups);
    const estimatedGroupSize = Math.ceil(targetCount / groupCount);
    const deploysToAllTargets = formData.targetFilterQuery?.trim() === 'controllerId==*';

    return (
        <WizardCard title={t('wizard.review.title')} $isModal={isModal}>
            <Title level={5}>{t('wizard.review.impactTitle')}</Title>
            <ImpactSummary>
                <ImpactMetric>
                    <Text type="secondary">{t('wizard.review.targetCount')}</Text>
                    <ImpactValue>{isLoadingTargets ? '-' : targetCount}</ImpactValue>
                </ImpactMetric>
                <ImpactMetric>
                    <Text type="secondary">{t('wizard.review.groups')}</Text>
                    <ImpactValue>{formData.amountGroups}</ImpactValue>
                </ImpactMetric>
                <ImpactMetric>
                    <Text type="secondary">{t('wizard.review.estimatedGroupSize')}</Text>
                    <ImpactValue>{isLoadingTargets ? '-' : estimatedGroupSize}</ImpactValue>
                </ImpactMetric>
            </ImpactSummary>

            {deploysToAllTargets && (
                <Alert
                    type="warning"
                    showIcon
                    title={t('wizard.review.allTargetsWarning')}
                    description={t('wizard.review.allTargetsWarningDescription', { count: targetCount })}
                    style={{ marginBottom: 16 }}
                />
            )}

            <Alert
                type="info"
                showIcon
                title={t('wizard.review.executionTitle')}
                description={t('wizard.review.executionDescription')}
                style={{ marginBottom: 16 }}
            />

            <Descriptions bordered column={1} size="small">
                <Descriptions.Item label={t('wizard.review.name')}>{formData.name}</Descriptions.Item>
                <Descriptions.Item label={t('wizard.review.description')}>
                    <ReleaseNotesPreview>{formData.description || '-'}</ReleaseNotesPreview>
                </Descriptions.Item>
                <Descriptions.Item label={t('wizard.review.distributionSet')}>{formData.distributionSetName}</Descriptions.Item>
                <Descriptions.Item label={t('wizard.review.targetFilter')}>
                    {formData.targetFilterQuery ? (
                        <FilterCode>
                            {formData.targetFilterQuery}
                        </FilterCode>
                    ) : (
                        <Tag color="green">{t('wizard.review.allTargets')}</Tag>
                    )}
                </Descriptions.Item>
                <Descriptions.Item label={t('wizard.review.groups')}>{formData.amountGroups}</Descriptions.Item>
                <Descriptions.Item label={t('wizard.review.successThreshold')}>{formData.successThreshold}%</Descriptions.Item>
                <Descriptions.Item label={t('wizard.review.errorThreshold')}>{formData.errorThreshold}%</Descriptions.Item>
            </Descriptions>

            <PreviewSection>
                <Title level={5} style={{ marginBottom: 4 }}>
                    {t('wizard.targetFilter.preview')}
                </Title>
                <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
                    {t('wizard.review.previewDescription', {
                        visible: targetsData?.content?.length || 0,
                        total: targetCount,
                    })}
                </Text>
                <Table
                    dataSource={targetsData?.content || []}
                    columns={[
                        { title: t('wizard.targetFilter.previewColumns.name'), dataIndex: 'name', key: 'name', width: TABLE_COLUMN_WIDTH.name, ellipsis: true },
                        { title: t('wizard.targetFilter.previewColumns.ipAddress'), dataIndex: 'ipAddress', key: 'ipAddress', width: TABLE_COLUMN_WIDTH.ipAddress, render: (ip: string) => ip || '-' },
                        { title: t('wizard.targetFilter.previewColumns.type'), dataIndex: 'targetTypeName', key: 'type', width: TABLE_COLUMN_WIDTH.type, ellipsis: true, render: (type: string) => type || '-' },
                    ]}
                    rowKey="id"
                    size="small"
                    pagination={false}
                    scroll={{ x: TABLE_SCROLL_X, y: 300 }}
                    loading={isLoadingTargets}
                />
            </PreviewSection>
        </WizardCard>
    );
};
