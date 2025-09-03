import { Tab, Tabs, TextField } from '@mui/material';
import {
    BlockEneColorRankImg,
    BlockEnecolorRankText,
    BlockInputEnecolorImage,
    BlockInputEnecolorText,
} from '@src/types/block';
import { AdvancedSetting, Model } from '@src/types/types';
import { useEffect, useState } from 'react';
import { ChatGPTChoiceContent } from '../../ChatGPTChoice';
import { ConditionChatContent } from '../../ContinuousChat';
import { cloneDeep, values } from 'lodash';
import useLLMModels from '@src/hooks/useLLMModels';
import { LLM_VERSION_SETTING } from '@src/configs/constants';
import LLMVersionContent from '../../Partials/LLMVersionContent';
import { Button, Modal } from 'antd';

const TABS = {
    versionSetting: {
        index: 0,
        label: 'バージョン指定',
    },
    continuousChat: {
        index: 2,
        label: 'チャット内容の継続',
    },
    versionUserChoice: {
        index: 1,
        label: 'ユーザがバージョン選択',
    },
};

interface DefaultAdvancedSetting extends AdvancedSetting {
    chatTitle: string;
}

export const DEFAULT_ADVANCED_SETTING: DefaultAdvancedSetting = {
    temperature: '1',
    max_tokens: null,
    top_p: '1',
    frequency_penalty: '0',
    presence_penalty: '0',
    stop: null,
    chatTitle: '',
};

interface LLMModalSettingProps {
    onAddBlock: (
        type: string,
        url?: string,
        selectedTextSetting?: any,
        blockInputEnecolor?: BlockInputEnecolorText | BlockInputEnecolorImage,
        blockEnecolor?: BlockEnecolorRankText | BlockEneColorRankImg,
        extendedBlockType?: string,
        initData?: any
    ) => void;
    isOpen: boolean;
    onClose: () => void;
    extendedBlockType?: string;
}

const LLMModalSetting: React.FC<LLMModalSettingProps> = ({ onAddBlock, isOpen, onClose, extendedBlockType }) => {
    const [activeTab, setActiveTab] = useState<number>(0);
    const { modelList } = useLLMModels();

    // -----------------Version Setting-----------------
    const [isAdvanced, setIsAdvanced] = useState(false);
    const [model, setModel] = useState<Model>({});

    useEffect(() => {
        if (isAdvanced) {
            const newModel = cloneDeep(model);

            if (model.temperature === undefined || model.temperature === null) {
                newModel.temperature = DEFAULT_ADVANCED_SETTING.temperature;
            }

            if (model.max_tokens === undefined || model.max_tokens === null) {
                newModel.max_tokens = DEFAULT_ADVANCED_SETTING.max_tokens;
            }

            if (model.top_p === undefined || model.top_p === null) {
                newModel.top_p = DEFAULT_ADVANCED_SETTING.top_p;
            }

            if (model.frequency_penalty === undefined || model.frequency_penalty === null) {
                newModel.frequency_penalty = DEFAULT_ADVANCED_SETTING.frequency_penalty;
            }

            if (model.presence_penalty === undefined || model.presence_penalty === null) {
                newModel.presence_penalty = DEFAULT_ADVANCED_SETTING.presence_penalty;
            }

            if (model.stop === undefined || model.stop === null) {
                newModel.stop = DEFAULT_ADVANCED_SETTING.stop;
            }

            if (model.chatTitle === undefined || model.chatTitle === null || model.chatTitle === '') {
                const allModel = values(modelList ?? {})
                    .map((item) => item.models)
                    .flat();
                newModel.chatTitle = allModel.find((item) => item.id === model.id)?.name;
            }

            setModel(newModel);
        }
    }, [isAdvanced]);

    // -----------------Version User Choice-----------------
    const [titleUserChoice, setTitleUserChoice] = useState<string>('');
    const [selectedModelsUserChoice, setSelectedModelsUserChoice] = useState<{ index: number; model: Model }[]>([]);

    const handleChangeUserChoice = (model: Model, index: number) => {
        setSelectedModelsUserChoice((prev) => {
            if (prev.some((item) => item.index === index)) {
                return prev.filter((item) => item.index !== index);
            }
            return [...prev, { index, model }];
        });
    };

    // -----------------Continuous Chat-----------------
    const [titleContinuousChat, setTitleContinuousChat] = useState<string>('');

    // --------------------------------------------------

    const handleAddBlock = () => {
        onClose();
        switch (activeTab) {
            case TABS.versionSetting.index: {
                const advancedSetting = !isAdvanced
                    ? {}
                    : {
                          temperature: model.temperature,
                          max_tokens: model.max_tokens,
                          top_p: model.top_p,
                          frequency_penalty: model.frequency_penalty,
                          presence_penalty: model.presence_penalty,
                          stop: model.stop,
                      };

                const initData = {
                    modelId: model.id,
                    parentId: '',
                    chatTitle: '',
                    dataStructureId: '',
                    ...advancedSetting,
                };

                onAddBlock(
                    LLM_VERSION_SETTING,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    extendedBlockType,
                    initData
                );
                break;
            }

            case TABS.versionUserChoice.index: {
                const initData = {
                    chatTitle: titleUserChoice,
                    modelIds: selectedModelsUserChoice.map((item) => item.model.id),
                    parentId: '',
                    dataStructureId: '',
                };

                onAddBlock(
                    'versionUserChoice',
                    undefined,
                    { title: titleUserChoice },
                    undefined,
                    undefined,
                    extendedBlockType,
                    initData
                );
                break;
            }

            case TABS.continuousChat.index: {
                const initData = {
                    dataStructureId: titleContinuousChat,
                    parentId: '',
                };

                onAddBlock(
                    'continuousChat',
                    undefined,
                    { title: titleContinuousChat },
                    undefined,
                    undefined,
                    extendedBlockType,
                    initData
                );
                break;
            }
        }
    };

    // -------------------Reset Values--------------------

    useEffect(() => {
        if (!isOpen) {
            setActiveTab(TABS.versionSetting.index);
            setIsAdvanced(false);
            setModel({});
            setTitleUserChoice('');
            setSelectedModelsUserChoice([]);
            setTitleContinuousChat('');
        }
    }, [isOpen]);

    return (
        <Modal centered title="バージョン指定の方法" onCancel={onClose} open={isOpen} width={600} footer={null}>
            {/* <div className="flex flex-col">
                <div className="flex justify-center gap-1">
                    <Tabs
                        value={activeTab}
                        onChange={(event: any, newValue: any) => {
                            setActiveTab(newValue);
                        }}
                        className="w-full"
                        variant="fullWidth"
                    >
                        {Object.keys(TABS).map((key) => (
                            <Tab key={key} label={TABS[key].label} value={TABS[key].index} />
                        ))}
                    </Tabs>
                </div>

                <div>
                    {activeTab === TABS.versionSetting.index && (
                        <LLMVersionContent
                            model={model}
                            setModel={setModel}
                            isAdvanced={isAdvanced}
                            setIsAdvanced={setIsAdvanced}
                            isModal={true}
                        />
                    )}

                    {activeTab === TABS.versionUserChoice.index && (
                        <div className="flex flex-col mt-2 gap-y-2">
                            <div className="flex flex-col items-center gap-2">
                                <span className="text-sm font-bold">チャットタイトル</span>
                                <TextField
                                    variant="outlined"
                                    className="w-[300px]"
                                    size="small"
                                    value={titleUserChoice}
                                    onChange={(e) => setTitleUserChoice(e.target.value)}
                                />
                            </div>

                            <ChatGPTChoiceContent
                                // @ts-ignore
                                block={{
                                    data: {
                                        modelIds: selectedModelsUserChoice.map((item) => item.model.id),
                                    },
                                }}
                                chapterError={{}}
                                handleSelect={handleChangeUserChoice}
                            />
                        </div>
                    )}

                    {activeTab === TABS.continuousChat.index && (
                        <div className="mt-2 text-black">
                            <ConditionChatContent
                                onChangeStruct={(value) => setTitleContinuousChat(value)}
                                chapterError={{}}
                            />
                        </div>
                    )}

                    <div className="flex justify-center mt-7">
                        <button
                            onClick={handleAddBlock}
                            className="bg-[#4d9efa] text-white reset-button py-2 px-4 rounded-md cursor-pointer font-bold"
                        >
                            選択
                        </button>
                    </div>
                </div>
            </div> */}

            <LLMVersionContent
                model={model}
                setModel={setModel}
                isAdvanced={isAdvanced}
                setIsAdvanced={setIsAdvanced}
                isModal={true}
            />
            <div className="flex justify-center mt-5">
                <Button type="primary" onClick={handleAddBlock}>
                    選択
                </Button>
            </div>
        </Modal>
    );
};

export default LLMModalSetting;
