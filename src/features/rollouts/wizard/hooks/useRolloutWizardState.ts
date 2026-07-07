import { useEffect, useMemo, useState } from 'react';
import { Form } from 'antd';
import { useGetDistributionSets } from '@/api/generated/distribution-sets/distribution-sets';
import { useGetDistributionSetTypes } from '@/api/generated/distribution-set-types/distribution-set-types';
import { useGetTargets } from '@/api/generated/targets/targets';
import { useGetTargetTags } from '@/api/generated/target-tags/target-tags';
import { useGetTargetTypes } from '@/api/generated/target-types/target-types';
import { buildTargetFilter, type TargetFilterBuilderState } from '../utils/buildTargetFilter';

export interface WizardFormData {
    name: string;
    description?: string;
    distributionSetId?: number;
    distributionSetName?: string;
    targetFilterQuery?: string;
    amountGroups: number;
    successThreshold: number;
    errorThreshold: number;
}

export const useRolloutWizardState = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState<WizardFormData>({
        name: '',
        amountGroups: 1,
        successThreshold: 80,
        errorThreshold: 20,
    });

    const [isCheckingName, setIsCheckingName] = useState(false);
    const [nameError, setNameError] = useState<string | null>(null);

    const [dsSearchValue, setDsSearchValue] = useState('');
    const [dsSearchField, setDsSearchField] = useState<'name' | 'version' | 'description'>('name');
    const [dsTypeFilter, setDsTypeFilter] = useState<string | undefined>(undefined);
    const [filterMode] = useState<'builder'>('builder');
    const [builderState, setBuilderState] = useState<TargetFilterBuilderState>({
        allTargets: false,
        targetTypes: [],
        targetTypeMode: 'anyOf',
        tags: [],
        tagMode: 'anyOf',
    });

    const [basicInfoForm] = Form.useForm<WizardFormData>();
    const [groupSettingsForm] = Form.useForm<WizardFormData>();

    const amountGroupsValue = Form.useWatch('amountGroups', groupSettingsForm);

    useEffect(() => {
        if (filterMode === 'builder') {
            const timer = setTimeout(() => {
                const fiql = buildTargetFilter(builderState);
                setFormData((prev) => ({ ...prev, targetFilterQuery: fiql }));
            }, 500);
            return () => clearTimeout(timer);
        }
        return undefined;
    }, [builderState, filterMode]);

    const dsQuery = useMemo(() => {
        const clauses: string[] = [];
        if (dsSearchValue) {
            clauses.push(`${dsSearchField}==*${dsSearchValue}*`);
        }
        if (dsTypeFilter) {
            clauses.push(`type==${dsTypeFilter}`);
        }
        return clauses.join(';');
    }, [dsSearchValue, dsSearchField, dsTypeFilter]);

    const { data: dsTypesData, isLoading: dsTypesLoading } = useGetDistributionSetTypes({ limit: 100 });
    const { data: dsData, isLoading: dsLoading } = useGetDistributionSets({
        limit: 50,
        q: dsQuery || undefined,
    });

    // 若在其它页面删除了已选分发集，列表里不再包含该 id，但 formData 仍可能残留旧 id —— 提交会 404。无筛选时若当前页结果中找不到已选 id，则清空。
    useEffect(() => {
        if (dsLoading) return;
        const selectedId = formData.distributionSetId;
        if (selectedId == null) return;
        const filterActive = Boolean(dsSearchValue || dsTypeFilter);
        if (filterActive) return;
        const list = dsData?.content ?? [];
        if (list.length === 0) return;
        const stillExists = list.some((ds) => ds.id === selectedId);
        if (!stillExists) {
            setFormData((prev) => ({
                ...prev,
                distributionSetId: undefined,
                distributionSetName: undefined,
            }));
        }
    }, [dsData, dsLoading, dsSearchValue, dsTypeFilter, formData.distributionSetId]);

    const { data: targetTagsData, isLoading: targetTagsLoading } = useGetTargetTags({ limit: 200 });
    const { data: targetTypesData, isLoading: targetTypesLoading } = useGetTargetTypes({ limit: 200 });

    // 与创建 Rollout 提交体中的 targetFilterQuery 保持一致（原先 controllerId==* 时传 undefined，预览与后端计数不一致）
    const { data: targetsData, isLoading: isLoadingTargets, refetch: refetchTargets } = useGetTargets(
        {
            q: formData.targetFilterQuery?.trim() || undefined,
            limit: 100,
        },
        {
            query: {
                enabled: false,
            },
        }
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            if (formData.targetFilterQuery || builderState.allTargets) {
                refetchTargets();
            }
        }, 600);
        return () => clearTimeout(timer);
    }, [formData.targetFilterQuery, builderState.allTargets, refetchTargets]);

    return {
        currentStep,
        setCurrentStep,
        formData,
        setFormData,
        builderState,
        setBuilderState,
        filterMode,
        dsSearchValue,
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
        refetchTargets,
    };
};
