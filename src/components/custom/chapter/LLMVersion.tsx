import CardCustom from '@src/components/custom/CardCustom';
import React, { useEffect, useState } from 'react';
import useLLMModels from '@src/hooks/useLLMModels';
import { readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { clearChapterErrorAtom } from '@src/store/atom/chapterError.atom';
import { BlockChatGptVersionSetting, BlockChatGptVersionUserChoice } from '@src/types/block';
import { Model } from '@src/types/types';
import { useSetAtom } from 'jotai';
import { cloneDeep, values } from 'lodash';
import store from 'store';

import { DEFAULT_ADVANCED_SETTING } from './contents/component/LLMModalSetting';
import LLMVersionContent from './Partials/LLMVersionContent';
import { VERSION_WARNING_KEY_LOCAL } from '@src/constants/llmModels';

type props = {
    block: BlockChatGptVersionUserChoice | BlockChatGptVersionSetting;
    onChange?: (p: any) => void;
    onDelete: () => void;
    onCopy: () => void;
    isShowAddButton: boolean;
    handleMultiCopy: (item: any) => void;
    handleGetIndex: () => void;
};

function LLMVersion({ block, onDelete, onCopy, isShowAddButton, handleMultiCopy, handleGetIndex }: props) {
    const updateBlocks = useSetAtom(readWriteBlocksAtom);
    const clearChapterError = useSetAtom(clearChapterErrorAtom);
    const [isAdvanced, setIsAdvanced] = useState(false);

    const { modelList } = useLLMModels();

    const handleSelect = (model: Model) => {
        const _block = cloneDeep(block);

        const advancedSetting = !isAdvanced
            ? {}
            : {
                  temperature: model.temperature ?? null,
                  top_p: model.top_p ?? null,
                  max_tokens: model.max_tokens ?? null,
                  frequency_penalty: model.frequency_penalty ?? null,
                  presence_penalty: model.presence_penalty ?? null,
                  stop: model.stop ?? null,
              };

        _block.data = {
            ...block?.data,
            modelId: model.id,
            ...advancedSetting,
            chatTitle: model.chatTitle,
        };
        updateBlocks(_block);
        clearChapterError('hasVersionSetting');
    };

    useEffect(() => {
        const { temperature, top_p, max_tokens, frequency_penalty, presence_penalty, stop } = block?.data as any;

        if (temperature || top_p || max_tokens || frequency_penalty || presence_penalty || stop) {
            setIsAdvanced(true);
        }
    }, [block?.data]);

    const model: Model = {
        // @ts-ignore
        id: block?.data?.modelId,
        chatTitle: block?.data?.chatTitle ?? '',
        // @ts-ignore
        temperature: block?.data?.temperature ?? null,
        // @ts-ignore
        top_p: block?.data?.top_p ?? null,
        // @ts-ignore
        max_tokens: block?.data?.max_tokens ?? null,
        // @ts-ignore
        frequency_penalty: block?.data?.frequency_penalty ?? null,
        // @ts-ignore
        presence_penalty: block?.data?.presence_penalty ?? null,
        // @ts-ignore
        stop: block?.data?.stop ?? '',
    };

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

            handleSelect(newModel);
        }
    }, [isAdvanced]);

    return (
        <div>
            <CardCustom
                isCopy={false}
                onCopy={onCopy}
                block={block}
                isShowAddButton={isShowAddButton}
                handleMultiCopy={handleMultiCopy}
                handleGetIndex={handleGetIndex}
                onDelete={() => {
                    onDelete();
                    store.set(VERSION_WARNING_KEY_LOCAL, false);
                }}
                title={`LLM Version`}
                color={'#00796B'}
                className={`border-2 border-solid pt-4 border-[#00796B] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px] w-full`}
            >
                <div className={`w-6 h-6 bg-[#00796B] absolute right-0 top-0`}></div>
                <LLMVersionContent
                    model={model}
                    setModel={handleSelect}
                    isAdvanced={isAdvanced}
                    setIsAdvanced={setIsAdvanced}
                />
            </CardCustom>
        </div>
    );
}

export default React.memo(LLMVersion);
