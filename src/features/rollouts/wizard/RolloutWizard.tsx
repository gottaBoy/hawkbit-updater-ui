import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Col, Steps,  theme } from 'antd';
import { useMessage } from '@/hooks/useMessage';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useCreate, useStart, getGetRolloutsQueryKey } from '@/api/generated/rollouts/rollouts';
import { PageHeader, PageLayout } from '@/components/patterns';
import { ActionGroup, ActionsBar, StepsCard, WizardContent, WizardLayout, WizardRightCol, WizardRow, WizardScrollable, WizardShell } from './components/WizardLayout';
import { BasicInfoStep } from './steps/BasicInfoStep';
import { DistributionSetStep } from './steps/DistributionSetStep';
import { TargetSelectionStep } from './steps/TargetSelectionStep';
import { ApprovalPolicyStep, ReviewStep } from './steps/ApprovalPolicyStep';
import { useRolloutWizardState } from './hooks/useRolloutWizardState';
import { useRolloutValidation } from './hooks/useRolloutValidation';

interface RolloutWizardProps {
    isModal?: boolean;
    onClose?: () => void;
    onSuccess?: (rolloutId: number) => void;
}

export const RolloutWizard: React.FC<RolloutWizardProps> = ({ isModal, onClose, onSuccess }) => {
    const navigate = useNavigate();
    const message = useMessage();
    const queryClient = useQueryClient();
    const { t } = useTranslation(['rollouts', 'common']);
    const { token } = theme.useToken();
    const creationIntent = useRef<'draft' | 'start'>('draft');
    const [pendingIntent, setPendingIntent] = useState<'draft' | 'start'>('draft');

    const finishCreation = (rolloutId: number) => {
if (isModal && onSuccess) {
            onSuccess(rolloutId);
        } else {
            navigate(`/rollouts/${rolloutId}`);
        }
    };

    const {
        currentStep,
        setCurrentStep,
        formData,
        setFormData,
        builderState,
        setBuilderState,
        filterMode,
        setDsSearchValue,
        dsSearchField,
        setDsSearchField,
        dsTypeFilter,
        setDsTypeFilter,
        basicInfoForm,
        groupSettingsForm,
        amountGroupsValue,
        isCheckingName,
        setIsCheckingName,
        nameError,
        setNameError,
        dsTypesData,
        dsTypesLoading,
        dsData,
        dsLoading,
        targetTagsData,
        targetTagsLoading,
        targetTypesData,
        targetTypesLoading,
        targetsData,
        isLoadingTargets,
    } = useRolloutWizardState();

    const startMutation = useStart({
        mutation: {
            onSuccess: (_data, variables) => {
                message.success(t('detail.messages.startSuccess'));
                finishCreation(variables.rolloutId);
            },
            onError: (_error, variables) => {
                message.warning(t('wizard.messages.cannotStartImmediately'));
                finishCreation(variables.rolloutId);
            },
        },
    });

    const createMutation = useCreate({
        mutation: {
            onSuccess: async (data) => {
                message.success(t('wizard.messages.createSuccess'));
                queryClient.invalidateQueries({ queryKey: getGetRolloutsQueryKey() });

                if (data.id) {
                    const rolloutId = data.id;
                    if (creationIntent.current === 'start') {
                        startMutation.mutate({ rolloutId });
                        return;
                    }
                    finishCreation(rolloutId);
                }
            },
            onError: (err: unknown) => {
                console.error('Rollout creation error:', err);
                const error = err as { response?: { data?: { message?: string; exceptionClass?: string }; status?: number }; message?: string };
                const errorMessage = error.response?.data?.message
                    || error.response?.data?.exceptionClass
                    || error.message
                    || t('wizard.messages.createError');
                message.error(errorMessage);
            },
        },
    });

    const { handleNext, handlePrev, handleCreate } = useRolloutValidation({
        currentStep,
        setCurrentStep,
        formData,
        setFormData,
        basicInfoForm,
        groupSettingsForm,
        setIsCheckingName,
        setNameError,
        filterMode,
        builderState,
        targetsData,
        createMutation,
    });

    const steps = useMemo(() => [
        { title: t('wizard.steps.basicInfo') },
        { title: t('wizard.steps.distributionSet') },
        { title: t('wizard.steps.targetFilter') },
        { title: t('wizard.steps.groupSettings') },
        { title: t('wizard.steps.review') },
    ], [t]);

    const submitRollout = (intent: 'draft' | 'start') => {
        creationIntent.current = intent;
        setPendingIntent(intent);
        handleCreate({ startImmediately: intent === 'start' });
    };

    const cancelWizard = () => {
        if (isModal) {
            onClose?.();
            return;
        }
        navigate('/rollouts');
    };

    const renderActions = () => (
        <ActionsBar>
            <Button onClick={cancelWizard}>{t('common:actions.cancel')}</Button>
            <ActionGroup gap={8} wrap>
                {currentStep > 0 && <Button onClick={handlePrev}>{t('wizard.buttons.previous')}</Button>}
                {currentStep < steps.length - 1 ? (
                    <Button type="primary" onClick={handleNext}>{t('wizard.buttons.next')}</Button>
                ) : (
                    <>
                        <Button
                            onClick={() => submitRollout('draft')}
                            loading={createMutation.isPending && pendingIntent === 'draft'}
                        >
                            {t('wizard.buttons.createDraft')}
                        </Button>
                        <Button
                            type="primary"
                            danger
                            onClick={() => submitRollout('start')}
                            loading={(createMutation.isPending || startMutation.isPending) && pendingIntent === 'start'}
                        >
                            {t('wizard.buttons.createAndStart')}
                        </Button>
                    </>
                )}
            </ActionGroup>
        </ActionsBar>
    );

    const renderStepContent = () => {
        switch (currentStep) {
            case 0:
                return (
                    <BasicInfoStep
                        form={basicInfoForm}
                        formData={formData}
                        nameError={nameError}
                        isCheckingName={isCheckingName}
                        onNameChange={() => setNameError(null)}
                        isModal={isModal}
                    />
                );
            case 1:
                return (
                    <DistributionSetStep
                        formData={formData}
                        onSelectDistributionSet={(distributionSetId, name) => setFormData(prev => ({
                            ...prev,
                            distributionSetId,
                            distributionSetName: name,
                        }))}
                        dsSearchField={dsSearchField}
                        setDsSearchField={setDsSearchField}
                        setDsSearchValue={setDsSearchValue}
                        dsTypeFilter={dsTypeFilter}
                        setDsTypeFilter={setDsTypeFilter}
                        dsTypesData={dsTypesData}
                        dsTypesLoading={dsTypesLoading}
                        dsData={dsData}
                        dsLoading={dsLoading}
                        isModal={isModal}
                    />
                );
            case 2:
                return (
                    <TargetSelectionStep
                        builderState={builderState}
                        setBuilderState={setBuilderState}
                        targetTypesData={targetTypesData}
                        targetTagsData={targetTagsData}
                        targetTypesLoading={targetTypesLoading}
                        targetTagsLoading={targetTagsLoading}
                        targetsData={targetsData}
                        isLoadingTargets={isLoadingTargets}
                        isModal={isModal}
                    />
                );
            case 3:
                return (
                    <ApprovalPolicyStep
                        form={groupSettingsForm}
                        formData={formData}
                        amountGroupsValue={amountGroupsValue}
                        targetsTotal={targetsData?.total || 0}
                        isModal={isModal}
                    />
                );
            case 4:
                return (
                    <ReviewStep
                        formData={formData}
                        targetsData={targetsData}
                        isLoadingTargets={isLoadingTargets}
                        isModal={isModal}
                    />
                );
            default:
                return null;
        }
    };

    const mainContent = (
        <WizardLayout vertical gap={token.marginLG}>
            <StepsCard className="steps-card">
                <Steps
                    current={currentStep}
                    items={steps}
                    orientation={isModal ? 'horizontal' : 'vertical'}
                    size="small"
                    responsive={false}
                />
            </StepsCard>

            <WizardContent vertical gap={token.marginLG}>
                <WizardScrollable>
                    {renderStepContent()}
                </WizardScrollable>
                {renderActions()}
            </WizardContent>
        </WizardLayout>
    );

    if (isModal) {
        return (
            <WizardShell>
                {mainContent}
            </WizardShell>
        );
    }

    return (
        <PageLayout>
            <PageHeader
                title={t('wizard.title')}
                backLabel={t('detail.back')}
                onBack={() => navigate('/rollouts')}
            />
            <WizardRow gutter={[token.marginLG, token.marginLG]}>
                <Col xs={24} md={6}>
                    <StepsCard>
                        <Steps
                            current={currentStep}
                            items={steps}
                            orientation="vertical"
                            size="small"
                        />
                    </StepsCard>
                </Col>
                <WizardRightCol xs={24} md={18}>
                    {renderStepContent()}
                    {renderActions()}
                </WizardRightCol>
            </WizardRow>
        </PageLayout>
    );
};

export default RolloutWizard;
