import useLLMModels from '@src/hooks/useLLMModels';
import { AdvancedSetting, Model } from '@src/types/types';
import classNames from 'classnames';
import React, { Dispatch, FocusEvent, Fragment, SetStateAction, useEffect, useMemo, useRef, useState } from 'react';
import AIPricingModal from '../AIPricingModal';
import { LimitAdvancedSetting } from '@src/constants/content';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';
import CubeIcon from '@src/components/Icons/CubeIcon';
import { Tag } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import { values } from 'lodash';
import { useExpiredWarning } from '@src/components/AIVersions/Modals/ExpiredWarningmModal';
import dayjs from 'dayjs';
import { VERSION_WARNING_MIN, VERSION_WARNING_KEY_LOCAL } from '@src/constants/llmModels';
import store from 'store';

interface LLMVersionContentProps {
    isAdvanced: boolean;
    setIsAdvanced: Dispatch<SetStateAction<boolean>>;
    model: Model;
    setModel: Dispatch<SetStateAction<Model>>;
    isModal?: boolean;
}

const LLMVersionContent: React.FC<LLMVersionContentProps> = ({
    isAdvanced,
    setIsAdvanced,
    model,
    setModel,
    isModal = false,
}) => {
    const expiredWarning = useExpiredWarning();
    const [activeTab, setActiveTab] = useState<string | null>(null);
    const [activeGroup, setActiveGroup] = useState<string | null>(null);
    const [models, setModels] = useState([]);

    const { modelList = {}, loadingModels } = useLLMModels();

    const [isPricingModelOpen, setIsPricingModelOpen] = useState<boolean>(false);

    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE].includes(studio?.plan);
    }, [studio]);

    const currentModel = useMemo(() => {
        if (model?.id && model) {
            const allModels = values(modelList ?? {})
                .map((item) => item?.models)
                .flat();
            const currentModel = allModels.find((item) => item.id == model.id);
            return currentModel ?? null;
        }
        return null;
    }, [model, modelList]);

    useEffect(() => {
        if (currentModel?.expired && !store.get(VERSION_WARNING_KEY_LOCAL)) {
            const today = dayjs(new Date());
            const expiredDate = dayjs(dayjs(currentModel?.expired).format('YYYY-MM-DD'));
            const day = expiredDate.diff(today, 'day');
            if (day <= VERSION_WARNING_MIN) {
                expiredWarning.open(currentModel);
                store.set(VERSION_WARNING_KEY_LOCAL, true);
            }
        }
    }, [currentModel]);

    const handleChangeSetting = (key: keyof Model, value: number | string) => {
        setModel({
            ...model,
            [key]: value,
        });
    };

    const handleChangeAdvancedSetting = (key: keyof AdvancedSetting, value: string) => {
        if (key === 'stop') {
            setModel({
                ...model,
                [key]: String(value),
            });
        } else {
            setModel({
                ...model,
                [key]: value.replace(/[^0-9.-]/g, ''),
            });
        }
    };

    const handleBlur = (e: FocusEvent<HTMLInputElement, Element>) => {
        const { min, max } = LimitAdvancedSetting[e.target.name as keyof typeof LimitAdvancedSetting];

        const newValue = Number(e.target.value);

        if (min !== null && newValue < min) {
            handleChangeAdvancedSetting(e.target.name as keyof AdvancedSetting, String(min));
        }

        if (max !== null && newValue > max) {
            handleChangeAdvancedSetting(e.target.name as keyof AdvancedSetting, String(max));
        }
    };

    const modelGroupList = useMemo(() => {
        const result = {};
        for (const [key, value] of Object.entries(modelList)) {
            const groups = value.models.reduce((acc: any, curr) => {
                const existingGroup = acc.find((group: any) => group.name === curr.name);
                if (existingGroup) {
                    existingGroup.models.push(curr);
                } else {
                    acc.push({
                        name: curr.name,
                        models: [curr],
                    });
                }

                return acc;
            }, []);
            result[key] = {
                name: value.name,
                service_type: value.service_type,
                groups: groups,
            };
        }

        if (!loadingModels) {
            let isFound = false;

            Object.entries(result).forEach(([key]) => {
                result[key].groups?.forEach((_group: any, groupKey: any) => {
                    _group?.models?.forEach((_model: any, modelKey: any) => {
                        if (result[key].groups[groupKey].models[modelKey]?.id === model?.id) {
                            isFound = true;
                            setActiveTab(key);
                            setActiveGroup(_group?.name);
                            setModels(_group?.models);
                        }
                    });
                });
            });

            if (!isFound) {
                const key = findDefaultModelKey(modelList) || Object.keys(modelList)[0];
                setActiveTab(result[key]?.service_type);
                setActiveGroup(result[key]?.groups[0]?.name);
                setModels(result[key]?.groups[0]?.models);
                // set default first model
                if (result[key]?.groups[0]?.models[0]?.id) setModel(result[key]?.groups[0]?.models[0]);
            }
        }

        return result;
    }, [modelList, loadingModels]);

    function findDefaultModelKey(data) {
        for (const key in data) {
            const models = data[key].models;
            const defaultModel = models.find((model) => model.isDefault === true);
            if (defaultModel) {
                return key;
            }
        }
        return null;
    };

    const handleChangeGroup = (key: any, item: any) => {
        setActiveTab(key);
        setActiveGroup(item?.groups[0].name);
        setModels(item?.groups[0].models);
    };

    const handleChangeGroupModel = (item: any) => {
        setActiveGroup(item?.name);
        setModels(item?.models);
    };

    const LLM_TYPE_ACTIVE = useMemo(() => {
        const allModels = values(modelList ?? {})
            .map((item) => item?.models)
            .flat();
        let result = [];
        allModels.forEach((model) => {
            if (!result.includes(model.service_type)) {
                result.push(model.service_type);
            }
        });
        return result;
    }, [modelList, loadingModels]);

    const isActive = ({ tabKey = '', groupKey = '' }) => {
        let currentTab = '';
        let currentGroup = '';
        Object.entries(modelGroupList).forEach(([key]) => {
            modelGroupList[key].groups?.forEach((_group: any, groupKey: any) => {
                _group?.models?.forEach((_model: any, modelKey: any) => {
                    if (modelGroupList[key].groups[groupKey].models[modelKey]?.id === model?.id) {
                        currentTab = key;
                        currentGroup = _group?.name;
                        return;
                    }
                });
            });
        });
        if (tabKey && tabKey == currentTab) return true;
        if (groupKey && groupKey == currentGroup) return true;
        return false;
    };

    return (
        <>
            <AIPricingModal
                activeAI={activeTab}
                isOpen={isPricingModelOpen}
                onClose={() => setIsPricingModelOpen(false)}
            />
            <div className="flex flex-col">
                <div className={`grid grid-cols-${LLM_TYPE_ACTIVE.length} gap-2`}>
                    {Object.entries(modelGroupList).map(([key]) => (
                        <Fragment key={key}>
                            {LLM_TYPE_ACTIVE.includes(modelGroupList?.[key]?.service_type) && (
                                <button
                                    style={{
                                        borderBottom: activeTab === key ? '2px solid black' : undefined,
                                    }}
                                    onClick={() => handleChangeGroup(key, modelGroupList?.[key])}
                                    className={classNames(
                                        ' col-span-1 py-2 font-bold text-black bg-transparent border-x-[0px] border-t-[0px] outline-none transition-all',
                                        {
                                            'cursor-pointer': LLM_TYPE_ACTIVE.includes(
                                                modelGroupList?.[key]?.service_type
                                            ),
                                            'opacity-[0.5]': activeTab !== key,
                                            'cursor-not-allowed': !LLM_TYPE_ACTIVE.includes(
                                                modelGroupList?.[key]?.service_type
                                            ),
                                        }
                                    )}
                                >
                                    <span>{modelGroupList?.[key]?.name}</span>
                                    {isActive({ tabKey: key }) && (
                                        <div className="w-1 h-1 bg-green-500 rounded-full inline-block ml-1 mb-2"></div>
                                    )}
                                </button>
                            )}
                        </Fragment>
                    ))}
                </div>
            </div>

            <div
                className={`grid gap-y-3 p-2 rounded bg-[#b2dfdb] mt-2 grid-cols-${modelGroupList?.[activeTab]?.groups?.length}`}
            >
                {modelGroupList?.[activeTab]?.groups?.map((item: any, index: any) => (
                    <button
                        onClick={() => handleChangeGroupModel(item)}
                        key={index}
                        className={classNames(
                            'col-span-1 flex items-center gap-x-[2px] border-none outline-none py-2 justify-center rounded cursor-pointer transition-all',
                            item?.name === activeGroup ? 'bg-white text-[#74aa9c]' : 'bg-transparent text-gray-400'
                        )}
                    >
                        <div className="flex flex-col items-center">
                            <div className="font-semibold">
                                <span className="text-[11px]">{item?.name}</span>
                                {isActive({ groupKey: item?.name }) && (
                                    <div className="w-1 h-1 bg-green-500 rounded-full inline-block ml-1 mb-1"></div>
                                )}
                            </div>
                        </div>
                    </button>
                ))}
            </div>

            <div className="flex items-center flex-wrap gap-y-2 mt-2">
                {models?.length > 0 &&
                    models.map((item: any, index: any) => (
                        <Tag
                            key={index}
                            onClick={() => {
                                !isModal
                                    ? setModel({
                                          id: item.id,
                                      })
                                    : setModel((prevModel) => ({
                                          ...prevModel,
                                          id: item.id,
                                      }));
                            }}
                            icon={item.id == model.id ? <CheckCircleOutlined /> : ''}
                            color={item.id == model.id ? 'success' : 'default'}
                            className="p-1 px-2"
                        >
                            {item.model}
                        </Tag>
                    ))}
            </div>

            <div className={classNames('flex items-center justify-end h-8 gap-x-2 mt-2')}>
                <button
                    onClick={() => setIsPricingModelOpen(true)}
                    className="bg-transparent border-none outline-none cursor-pointer"
                >
                    <CubeIcon className="w-[20px] h-[20px]" />
                </button>
                <button
                    onClick={() => setIsAdvanced(!isAdvanced)}
                    disabled={isLooked}
                    className={classNames(
                        'bg-transparent border-[1px] border-gray-500 text-gray-500 w-[84px] flex justify-center items-center rounded cursor-pointer h-full transition-all',
                        {
                            '!bg-[#74aa9c] !border-none !text-white !font-bold': isAdvanced,
                            disable: isLooked,
                        }
                    )}
                >
                    Advanced
                </button>
            </div>

            {isAdvanced && (
                <div className="grid grid-cols-2 mt-5 text-black gap-x-5 gap-y-2 llm-advanced-setting">
                    <div className="flex flex-col col-span-2 gap-y-1">
                        <span className="text-sm">Chat title</span>
                        <input
                            type="text"
                            value={model?.chatTitle}
                            onChange={(e) => handleChangeSetting('chatTitle', e.target.value)}
                            className="bg-transparent outline-none border-[1px] border-gray-400 rounded-md text-sm px-2 py-1 text-gray-400"
                        />
                    </div>
                    <div className="flex flex-col col-span-1 py-1">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col gap-y-[2px]">
                                <span className="text-sm">Temperature</span>
                                <span className="text-xs text-gray-400">
                                    Min: {LimitAdvancedSetting.temperature.min}, Max:{' '}
                                    {LimitAdvancedSetting.temperature.max}
                                </span>
                            </div>
                            <input
                                value={model.temperature}
                                type="tel"
                                onChange={(e) => handleChangeAdvancedSetting('temperature', e.target.value)}
                                name="temperature"
                                onBlur={handleBlur}
                                className="w-14 px-[6px] py-1 text-black bg-transparent border-[#ccc] rounded-md text-end"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col col-span-1 py-1">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col gap-y-[2px]">
                                <span className="text-sm">Top P</span>
                                <span className="text-xs text-gray-400">Min: {LimitAdvancedSetting.top_p.min}</span>
                            </div>
                            <input
                                value={model.top_p}
                                min={0}
                                max={1}
                                type="number"
                                name="top_p"
                                onBlur={handleBlur}
                                onChange={(e) => handleChangeAdvancedSetting('top_p', e.target.value)}
                                className="w-14 px-[6px] py-1 text-black bg-transparent border-[#ccc] rounded-md text-end"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col col-span-1 py-1">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col gap-y-[2px]">
                                <span className="text-sm">Maximum length</span>
                                <span className="text-xs text-gray-400">
                                    Min: {LimitAdvancedSetting.max_tokens.min}
                                </span>
                            </div>
                            <input
                                value={model.max_tokens}
                                onChange={(e) => handleChangeAdvancedSetting('max_tokens', e.target.value)}
                                name="max_tokens"
                                onBlur={handleBlur}
                                max={1024}
                                className="w-14 px-[6px] py-1 text-black bg-transparent border-[#ccc] rounded-md text-end"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col col-span-1 py-1">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col gap-y-[2px]">
                                <span className="text-sm">Frequency penalty</span>
                                <span className="text-xs text-gray-400">
                                    Min: {LimitAdvancedSetting.frequency_penalty.min}, Max:{' '}
                                    {LimitAdvancedSetting.frequency_penalty.max}
                                </span>
                            </div>
                            <input
                                type="number"
                                min={0}
                                max={2}
                                value={model.frequency_penalty}
                                onChange={(e) => handleChangeAdvancedSetting('frequency_penalty', e.target.value)}
                                name="frequency_penalty"
                                onBlur={handleBlur}
                                className="w-14 px-[6px] py-1 text-black bg-transparent border-[#ccc] rounded-md text-end"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col col-span-1 gap-y-1">
                        <span className="text-sm">Stop sequences</span>
                        <span className="text-xs text-gray-400">Enter sequence and press Tab</span>
                        <input
                            type="text"
                            className="border-[1px] border-[#ccc] rounded-md bg-transparent py-2 px-4 text-black"
                            value={model.stop}
                            name="stop"
                            onChange={(e) => handleChangeAdvancedSetting('stop', e.target.value)}
                        />
                    </div>

                    <div className="flex flex-col col-span-1 py-1">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col gap-y-[2px]">
                                <span className="text-sm">Presence penalty</span>
                                <span className="text-xs text-gray-400">
                                    Min: {LimitAdvancedSetting.presence_penalty.min}, Max:{' '}
                                    {LimitAdvancedSetting.presence_penalty.max}
                                </span>
                            </div>
                            <input
                                value={model.presence_penalty}
                                onChange={(e) => handleChangeAdvancedSetting('presence_penalty', e.target.value)}
                                name="presence_penalty"
                                onBlur={handleBlur}
                                className="w-14 px-[6px] py-1 text-black bg-transparent border-[#ccc] rounded-md text-end"
                            />
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default React.memo(LLMVersionContent);
