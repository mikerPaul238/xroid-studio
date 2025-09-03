import React from 'react';
import TextTemplate from '@src/components/custom/chapter/TextTemplate';
import ImageTemplate from '@src/components/custom/chapter/screnarioContents/ImageTemplate';
import {
    CHAT_GTP_ANSWER,
    ENECOLOR_RANK_IMG,
    ENECOLOR_RANK_IMG_V2,
    ENECOLOR_RANK_TEXT,
    ENECOLOR_RANK_TEXT_V2,
    EXIT_IMAGE,
    FOR_END,
    FOR_START,
    IF_END,
    IF_START,
    INPUT_ENECOLOR_IMAGE,
    INPUT_ENECOLOR_TEXT,
    MULTI_PROMPT_INPUT_ANSWER,
    MULTI_TURN_ANSWER,
    NO_VARIABLE_TEXT,
    SINGLE_TURN_PROMPT,
    SINGLE_TURN_AI_PROMPT,
    QA_DOCS_BLOCK,
    RECORD_END,
    RECORD_START,
    START_IMAGE,
    TEXT_V2,
    UROID_CHARPROMPT,
    UROID_DEFAULT_IMAGE_CHOICE,
    UROID_DEFAULT_IMAGE_RANDOM,
    UROID_DEFAULTIMAGE,
    UROID_DEFAULTVOICE,
    UROID_DES,
    UROID_NAME,
    UROID_THUMB,
    VIDEO,
    VIMEO,
    YOUTUBE,
    CHATMODE,
    CHARACTER_MODE,
    BACKGROUND,
    PRELOADING,
    SYSTEM_PROMPT,
    MULTI_TURN_PROMPT,
    SINGLE_TURN_AI_ANSWER,
    SINGLE_TURN_ANSWER,
    LLM_VERSION_SETTING,
    TEXT,
    IMAGE,
    GRAPH_4,
    GRAPH,
    INPUT,
} from '@src/configs/constants';
import RangeImageTemplate from '@src/components/custom/chapter/screnarioContents/RangeImageTemplate';
import EnecolorTemplate from '@src/components/custom/chapter/screnarioContents/EnecolorTemplate';
import GraphTemplate from '@src/components/custom/chapter/screnarioContents/GraphTemplate';
import InputTemplate from '@src/components/custom/chapter/screnarioContents/InputTemplate';
import ChoiceTemplate from '@src/components/custom/chapter/screnarioContents/ChoiceTemplate';
import If_StartTemplate from '@src/components/custom/chapter/screnarioContents/If_StartTemplate';
import If_EndTemplate from '@src/components/custom/chapter/screnarioContents/If_EndTemplate';
import For_StartTemplate from '@src/components/custom/chapter/screnarioContents/For_StartTemplate';
import For_EndTemplate from '@src/components/custom/chapter/screnarioContents/For_EndTemplate';
import DelayTemplate from '@src/components/custom/chapter/screnarioContents/DelayTemplate';
import RecordStartTemplate from '@src/components/custom/chapter/screnarioContents/Record_StartTemplate';
import Record_EndTemplate from '@src/components/custom/chapter/screnarioContents/Record_EndTemplate';
import MotionTemplate from '@src/components/custom/chapter/screnarioContents/MotionTemplate';
import SlideTemplate from '@src/components/custom/chapter/screnarioContents/SlideTemplate';
import StartShowSlideTemplate from '@src/components/custom/chapter/screnarioContents/StartShowSlideTemplate';
import { Chapter } from '@src/types/types';
import PopupTemplate from '@src/components/custom/chapter/PopupTemplate';
import VideoTemplate from '@src/components/custom/chapter/screnarioContents/VideoTemplate';
import { ControlTemplate } from '@src/components/custom/chapter/screnarioContents/ControlTemplate';
import TimerStartTemplate from '@src/components/custom/chapter/screnarioContents/TimerStartTemplate';
import TimerEndTemplate from '@src/components/custom/chapter/screnarioContents/TimerEndTemplate';
import ChatGPTAnswer from '@src/components/custom/chapter/screnarioContents/ChatGPTAnswer';
import Prompt from '@src/components/custom/chapter/Prompt';
import ChatGPTVersionUserChoice from '@src/components/custom/chapter/ChatGPTVersionUserChoice';
import ContinuousChat from '@src/components/custom/chapter/ContinuousChat';
import {
    Block,
    BlockAssociateAI,
    BlockBackground,
    BlockChatGptAnswer,
    BlockChatGptVersionSetting,
    BlockChatGptVersionUserChoice,
    BlockChoice,
    BlockContinuousChat,
    BlockControl,
    BlockDelay,
    BlockEneColorRankImg,
    BlockEnecolorRankText,
    BlockForEnd,
    BlockForStart,
    BlockGraph,
    BlockIfEnd,
    BlockIfStart,
    BlockImage,
    BlockInput,
    BlockInputEnecolorImage,
    BlockInputEnecolorText,
    BlockMotion,
    BlockPopup,
    BlockPrompt,
    BlockPromptInput,
    BlockRecordEnd,
    BlockRecordStart,
    BlockShowSlide,
    BlockSlide,
    BlockStartImg,
    BlockText,
    BlockTimerEnd,
    BlockTimerStart,
    BlockTimerTrigger,
    BlockUroidCharPrompt,
    BlockURoidDefaultImage,
    BlockURoidDefaultImageChoice,
    BlockURoidDefaultImageRandom,
    BlockURoidDefaultVoice,
    BlockURoidDescription,
    BlockURoidName,
    BlockURoidThumbnail,
    BlockVideo,
    ChatMode,
    CharacterMode,
    PreLoading,
} from '@src/types/block';
import UroidNameTemplate from '@src/components/custom/chapter/screnarioContents/UroidNameTemplate';
import UroidDescriptionTemplate from '@src/components/custom/chapter/screnarioContents/UroidDescriptionTemplate';
import UroidCharPromptHeaderTemplate from '@src/components/custom/chapter/screnarioContents/UroidCharPromptHeaderTemplate';
import UroidThumbTemplate from '@src/components/custom/chapter/screnarioContents/UroidThumbTemplate';
import UroidDefaultImageTemplate from '@src/components/custom/chapter/screnarioContents/UroidDefaultImageTemplate';
import UroidDefaultImageChoiceTemplate from '@src/components/custom/chapter/screnarioContents/UroidDefaultImageChoiceTemplate';
import UroidDefaultImageRandomTemplate from '@src/components/custom/chapter/screnarioContents/UroidDefaultImageRandomTemplate';
import { UroidCommonFunction } from '@src/components/custom/chapter/screnarioContents/UroidCommonFunction';
import { useAtom, useAtomValue } from 'jotai';
import { chapterErrorAtom } from '@src/store/atom/chapterError.atom';
import { blocksAtom } from '@src/store/atom/blocks.atom';
import TextTemplateV2 from '../../TextTemplateV2';
import PromptV2 from '@src/components/custom/chapter/PromptV2';
import ChatModeTemplate from '@src/components/custom/chapter/screnarioContents/ChatModeTemplate';
import QaBlockTemplate from '@src/components/custom/chapter/screnarioContents/QaBlockTemplate';
import BackgroundColorTemplate from '@src/components/custom/chapter/screnarioContents/BackgroundColorTemplate';
import { OptionLabel } from '../RightScenario';
import LLMVersion from '../../LLMVersion';
import MultiTurnPromptAnswer from '../../screnarioContents/MultiTurnPromptAnswer';
import CharacterModeTemplate from '../../screnarioContents/CharacterModeTemplate';
import UroidDefaultVoiceTemplate from '../../screnarioContents/UroidDefaultVoiceTemplate';

type props = {
    block: Block;
    index: number;
    onDelete: (index: number) => void;
    onCopy: (index: number) => void;
    chapter: Chapter;
    ids: Array<string>;
    onDeleteStartEnd: (index: number, type: string) => void;
    isShowAddButton?: boolean;
    handleGetIndex?: () => void;
    handleMultiCopy?: (type: string) => void;
    audio?: HTMLAudioElement;
    setAudio?: React.Dispatch<React.SetStateAction<HTMLAudioElement>>;
    disableSound?: boolean;
    handlePlay?: (player: any) => void;
};

function BlockItems({
    block,
    index,
    onDelete,
    onCopy,
    chapter,
    ids,
    onDeleteStartEnd,
    isShowAddButton,
    handleGetIndex,
    handleMultiCopy,
    audio,
    setAudio,
    disableSound,
    handlePlay,
}: props) {
    const chapterError = useAtomValue(chapterErrorAtom);
    const [blocks] = useAtom(blocksAtom);

    const promptBlock = blocks?.find(
        (item) => item.type === UROID_CHARPROMPT
    ) as BlockUroidCharPrompt;
    const promtBlockCondition = Boolean(
        chapterError.uRoidPromptHeader &&
        !promptBlock.data.isUserAction &&
        !promptBlock.data.characterPrompt &&
        chapter?.chapterType === 'createURoid'
    );

    switch (block?.type) {
        case CHATMODE:
            return (
                <ChatModeTemplate
                    type={block?.type}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    index={index}
                    block={block as ChatMode}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case CHARACTER_MODE:
            return (
                <CharacterModeTemplate
                    type={block?.type}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    index={index}
                    block={block as CharacterMode}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case TEXT:
        case NO_VARIABLE_TEXT:
            return (
                <TextTemplate
                    index={index}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockText}
                    audio={audio}
                    setAudio={setAudio}
                    disableSound={disableSound}
                />
            );
        case ENECOLOR_RANK_TEXT:
            return (
                <TextTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockEnecolorRankText}
                />
            );
        case ENECOLOR_RANK_TEXT_V2:
            return (
                <TextTemplateV2
                    chapter={chapter}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockEnecolorRankText}
                    audio={audio}
                    setAudio={setAudio}
                    disableSound={disableSound}
                    color={'#FFBFCB'}
                    title={
                        <>
                            <div>Enecolor</div>
                            <div>Text</div>
                        </>
                    }
                />
            );
        case IMAGE:
            return (
                <ImageTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    block={block as BlockImage}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case START_IMAGE:
        case EXIT_IMAGE:
            return (
                <RangeImageTemplate
                    type={block?.type}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    index={index}
                    block={block as BlockStartImg}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case BACKGROUND:
            return (
                <BackgroundColorTemplate
                    type={block?.type}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    index={index}
                    block={block as BlockBackground}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case ENECOLOR_RANK_IMG:
            return (
                <EnecolorTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    block={block as BlockEneColorRankImg}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case ENECOLOR_RANK_IMG_V2:
            return (
                <TextTemplateV2
                    chapter={chapter}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockEneColorRankImg}
                    audio={audio}
                    setAudio={setAudio}
                    disableSound={disableSound}
                    color={'#FFBFCB'}
                    title={
                        <>
                            <div>Enecolor</div>
                            <div>Image</div>
                        </>
                    }
                />
            );
        case GRAPH_4:
            return (
                <GraphTemplate
                    block={block as BlockGraph}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    is4EneColor={true}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case GRAPH:
            return (
                <GraphTemplate
                    block={block as BlockGraph}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    is4EneColor={false}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case INPUT:
            if (!block?.data?.max && !block?.data?.referenceData) {
                return (
                    <InputTemplate
                        handleMultiCopy={handleMultiCopy}
                        handleGetIndex={handleGetIndex}
                        isShowAddButton={isShowAddButton}
                        block={block as BlockInput}
                        onDelete={() => onDelete(index)}
                        onCopy={() => onCopy(index)}
                    />
                );
            }
            if (block?.data?.max !== null && block?.data?.max !== undefined) {
                return (
                    <InputTemplate
                        handleMultiCopy={handleMultiCopy}
                        handleGetIndex={handleGetIndex}
                        isShowAddButton={isShowAddButton}
                        block={block as BlockInput}
                        onDelete={() => onDelete(index)}
                        onCopy={() => onCopy(index)}
                        isNumberTemplate={true}
                    />
                );
            }
            return <></>;
        case 'choice':
            return (
                <ChoiceTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    block={block as BlockChoice}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                    structureIds={chapter?.dataStructureIds?.length ? chapter?.dataStructureIds : ids}
                />
            );

        case IF_START:
            return (
                <If_StartTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    block={block as BlockIfStart}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                />
            );

        case IF_END:
            return (
                <If_EndTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    block={block as BlockIfEnd}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                />
            );

        case FOR_START:
            return (
                <For_StartTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    block={block as BlockForStart}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                />
            );

        case FOR_END:
            return (
                <For_EndTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    block={block as BlockForEnd}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                />
            );

        case 'delay':
            return (
                <DelayTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    block={block as BlockDelay}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );

        case RECORD_START:
            return (
                <RecordStartTemplate
                    block={block as BlockRecordStart}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                />
            );

        case RECORD_END:
            return (
                <Record_EndTemplate
                    block={block as BlockRecordEnd}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                />
            );

        case 'motion':
            return (
                <MotionTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    block={block as BlockMotion}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );

        case 'slide':
            return (
                <SlideTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    block={block as BlockSlide}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );

        case 'show_slide':
            return (
                <StartShowSlideTemplate
                    block={block as BlockShowSlide}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    showSlideId={block.showSlideId}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );

        case CHAT_GTP_ANSWER:
            return (
                <ChatGPTAnswer
                    block={block as BlockChatGptAnswer}
                    index={index}
                    title={'ChatGPT Answer'}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                />
            );
        case MULTI_PROMPT_INPUT_ANSWER:
            return (
                <ChatGPTAnswer
                    block={block as BlockChatGptAnswer}
                    index={index}
                    title={'Multi Prompt Input Answer'}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                />
            );

        case MULTI_TURN_ANSWER:
            return (
                <MultiTurnPromptAnswer
                    block={block as BlockChatGptAnswer}
                    index={index}
                    title={''}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                    customTitleUI={
                        <div className="flex flex-col w-full gap-1">
                            <div className="flex items-center justify-center w-full gap-[6px]">
                                <div className="flex flex-col gap-y-[2px]">
                                    <OptionLabel title="User" className="!w-11" />
                                    <OptionLabel title="AI" arrow className="!w-11" />
                                </div>
                                <span className="text-xs text-white whitespace-nowrap">x ∞</span>
                            </div>
                            <span>Answer</span>
                        </div>
                    }
                />
            );

        case 'popup':
            return (
                <PopupTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    block={block as BlockPopup}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );

        case YOUTUBE:
        case VIMEO:
            return (
                <VideoTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    id={block.id}
                    block={block as BlockVideo}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                    handlePlay={handlePlay}
                />
            );

        case VIDEO:
            return (
                <VideoTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    id={block.id}
                    block={block as BlockVideo}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                    handlePlay={handlePlay}
                />
            );

        case 'control':
            return (
                <ControlTemplate
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    index={index}
                    block={block as BlockControl}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );

        case 'timer_start':
            return (
                <TimerStartTemplate
                    blockType={'timer'}
                    block={block as BlockTimerStart}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                />
            );

        case 'timer_end':
            return (
                <TimerEndTemplate
                    block={block as BlockTimerEnd}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                />
            );

        case 'time_trigger':
            return (
                <TimerStartTemplate
                    blockType={'time_trigger'}
                    block={block as BlockTimerTrigger}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case 'prompt':
            return (
                <Prompt
                    chapterId={chapter?.id}
                    noCharacterPrompt={false}
                    isPrompt={true}
                    isShowLogCheckBox={true}
                    title={'Prompt'}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockPrompt}
                />
            );
        case SINGLE_TURN_AI_PROMPT:
            return (
                <PromptV2
                    chapterId={chapter?.id}
                    isPrompt={true}
                    isShowLogCheckBox={true}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockPrompt}
                    customTitleUI={
                        <div className="flex flex-col w-full gap-y-1">
                            <div className="flex items-center justify-center gap-[6px]">
                                <div className="h-[22px] flex items-end">
                                    <OptionLabel title="AI" arrow className="!w-11" />
                                </div>
                                <span className="text-xs text-white whitespace-nowrap">x1</span>
                            </div>
                            <span className="text-xs text-center text-white">Prompt</span>
                        </div>
                    }
                />
            );
        case SINGLE_TURN_PROMPT:
            return (
                <PromptV2
                    chapterId={chapter?.id}
                    isPrompt={false}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockPromptInput}
                    customTitleUI={
                        <div className="flex flex-col w-full gap-1">
                            <div className="flex items-center justify-center w-full gap-[6px]">
                                <div className="flex flex-col gap-y-[2px]">
                                    <OptionLabel title="User" className="!w-11" />
                                    <OptionLabel title="AI" arrow className="!w-11" />
                                </div>
                                <span className="text-xs text-white whitespace-nowrap">x 1</span>
                            </div>
                            <span className="text-xs text-white">Prompt</span>
                        </div>
                    }
                />
            );
        case 'withoutChar_multiPromptInput':
            return (
                <Prompt
                    chapterId={chapter?.id}
                    noCharacterPrompt={block.type === 'withoutChar_multiPromptInput'}
                    isPrompt={false}
                    title={'Without Char Multi Prompt Input'}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockPromptInput}
                />
            );
        case MULTI_TURN_PROMPT:
            return (
                <PromptV2
                    chapterId={chapter?.id}
                    isPrompt={false}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockPromptInput}
                    customTitleUI={
                        <div className="flex flex-col w-full gap-1">
                            <div className="flex items-center justify-center gap-[6px]">
                                <div className="flex flex-col gap-y-[2px]">
                                    <OptionLabel title="User" className="!w-11" />
                                    <OptionLabel title="AI" arrow className="!w-11" />
                                </div>
                                <span className="text-xs text-white whitespace-nowrap">x ∞</span>
                            </div>
                            <span className="text-xs text-white">Prompt</span>
                        </div>
                    }
                />
            );
        case 'versionUserChoice':
            return (
                <ChatGPTVersionUserChoice
                    isShowAddButton={isShowAddButton}
                    handleMultiCopy={handleMultiCopy}
                    block={block as BlockChatGptVersionUserChoice}
                    handleGetIndex={handleGetIndex}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case LLM_VERSION_SETTING:
            return (
                <LLMVersion
                    isShowAddButton={isShowAddButton}
                    handleMultiCopy={handleMultiCopy}
                    block={block as BlockChatGptVersionSetting}
                    handleGetIndex={handleGetIndex}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case 'continuousChat':
            return (
                <ContinuousChat
                    block={block as BlockContinuousChat}
                    isShowAddButton={isShowAddButton}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case UROID_NAME:
            return (
                <UroidCommonFunction
                    block={block as BlockURoidName}
                    render={({ handleChangeField, handleCheckField }) => (
                        <UroidNameTemplate
                            chapter={chapter}
                            handleChangeField={handleChangeField}
                            handleCheckField={handleCheckField}
                            handleMultiCopy={handleMultiCopy}
                            handleGetIndex={handleGetIndex}
                            isShowAddButton={isShowAddButton}
                            block={block as BlockURoidName}
                            onDelete={() => onDelete(index)}
                            onCopy={() => onCopy(index)}
                        />
                    )}
                />
            );
        case UROID_DES:
            return (
                <UroidCommonFunction
                    block={block as BlockURoidDescription}
                    render={({ handleChangeField, handleCheckField }) => (
                        <UroidDescriptionTemplate
                            chapter={chapter}
                            handleChangeField={handleChangeField}
                            handleCheckField={handleCheckField}
                            handleMultiCopy={handleMultiCopy}
                            handleGetIndex={handleGetIndex}
                            isShowAddButton={isShowAddButton}
                            block={block as BlockURoidDescription}
                            onDelete={() => onDelete(index)}
                            onCopy={() => onCopy(index)}
                        />
                    )}
                />
            );
        case UROID_CHARPROMPT:
            return (
                <UroidCommonFunction
                    block={block as BlockUroidCharPrompt}
                    render={({ handleChangeField, handleCheckField }) => (
                        <UroidCharPromptHeaderTemplate
                            chapter={chapter}
                            condition={promtBlockCondition}
                            title={'Prompt'}
                            handleChangeField={handleChangeField}
                            handleCheckField={handleCheckField}
                            handleMultiCopy={handleMultiCopy}
                            handleGetIndex={handleGetIndex}
                            isShowAddButton={isShowAddButton}
                            block={block as BlockUroidCharPrompt}
                            onDelete={() => onDelete(index)}
                            onCopy={() => onCopy(index)}
                        />
                    )}
                />
            );
        case UROID_THUMB:
            return (
                <UroidCommonFunction
                    block={block as BlockURoidThumbnail}
                    render={({ handleCheckField, handleUploadImage, loading }) => (
                        <UroidThumbTemplate
                            chapter={chapter}
                            handleCheckField={handleCheckField}
                            handleUploadImage={handleUploadImage}
                            handleMultiCopy={handleMultiCopy}
                            handleGetIndex={handleGetIndex}
                            isShowAddButton={isShowAddButton}
                            block={block as BlockURoidThumbnail}
                            onDelete={() => onDelete(index)}
                            onCopy={() => onCopy(index)}
                            loading={loading}
                        />
                    )}
                />
            );
        case UROID_DEFAULTIMAGE:
            return (
                <UroidCommonFunction
                    block={block as BlockURoidDefaultImage}
                    render={({ handleCheckField, handleUploadImage, loading }) => (
                        <UroidDefaultImageTemplate
                            chapter={chapter}
                            handleCheckField={handleCheckField}
                            handleUploadImage={handleUploadImage}
                            handleMultiCopy={handleMultiCopy}
                            handleGetIndex={handleGetIndex}
                            isShowAddButton={isShowAddButton}
                            block={block as BlockURoidDefaultImage}
                            onDelete={() => onDelete(index)}
                            onCopy={() => onCopy(index)}
                            loading={loading}
                        />
                    )}
                />
            );
        case UROID_DEFAULT_IMAGE_CHOICE:
            return (
                <UroidDefaultImageChoiceTemplate
                    chapter={chapter}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    block={block as BlockURoidDefaultImageChoice}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case UROID_DEFAULTVOICE:
            return (
                <UroidCommonFunction
                    block={block as BlockURoidDefaultImageRandom}
                    render={({ handleChangeField, handleCheckField }) => (
                        <UroidDefaultVoiceTemplate
                            chapter={chapter}
                            handleCheckField={handleCheckField}
                            handleMultiCopy={handleMultiCopy}
                            handleGetIndex={handleGetIndex}
                            isShowAddButton={isShowAddButton}
                            block={block as BlockURoidDefaultVoice}
                            onDelete={() => onDelete(index)}
                            onCopy={() => onCopy(index)}
                            handleChangeField={handleChangeField}

                        />
                    )}
                />
            );
        case TEXT_V2:
            return (
                <TextTemplateV2
                    chapter={chapter}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockText}
                    audio={audio}
                    setAudio={setAudio}
                    disableSound={disableSound}
                />
            );
        case INPUT_ENECOLOR_TEXT:
            return (
                <TextTemplateV2
                    chapter={chapter}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockInputEnecolorText}
                    audio={audio}
                    setAudio={setAudio}
                    disableSound={disableSound}
                    color={'#FFBFCB'}
                    title={
                        <>
                            <div>Input</div>
                            <div>Enecolor</div>
                            <div>Text</div>
                        </>
                    }
                />
            );
        case INPUT_ENECOLOR_IMAGE:
            return (
                <TextTemplateV2
                    chapter={chapter}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockInputEnecolorImage}
                    audio={audio}
                    setAudio={setAudio}
                    disableSound={disableSound}
                    color={'#FFBFCB'}
                    title={
                        <>
                            <div>Input</div>
                            <div>Enecolor</div>
                            <div>Image</div>
                        </>
                    }
                />
            );
        case QA_DOCS_BLOCK:
            return (
                <QaBlockTemplate
                    chapter={chapter}
                    block={block as BlockAssociateAI}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                />
            );
        case SYSTEM_PROMPT:
            return (
                <PromptV2
                    chapterId={chapter?.id}
                    isPrompt={false}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDelete(index)}
                    onCopy={() => onCopy(index)}
                    block={block as BlockPromptInput}
                    customTitleUI={
                        <div className="flex flex-col w-full gap-y-1">
                            <div className="flex items-center justify-center gap-[6px]">
                                <div className="flex h-[22px] items-end">
                                    <OptionLabel title="Prompt" arrow className="!w-11" />
                                </div>
                                <span className="text-xs text-white whitespace-nowrap">x1</span>
                            </div>
                            <span className="text-xs text-center text-white">Prompt</span>
                        </div>
                    }
                />
            );
        case SINGLE_TURN_ANSWER:
            return (
                <ChatGPTAnswer
                    block={block as BlockChatGptAnswer}
                    index={index}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                    customTitleUI={
                        <div className="flex flex-col w-full gap-1">
                            <div className="flex items-center justify-center w-full gap-[6px]">
                                <div className="flex flex-col gap-y-[2px]">
                                    <OptionLabel title="User" className="!w-11" />
                                    <OptionLabel title="AI" arrow className="!w-11" />
                                </div>
                                <span className="text-xs text-white whitespace-nowrap">x 1</span>
                            </div>
                            <span>Answer</span>
                        </div>
                    }
                />
            );
        case SINGLE_TURN_AI_ANSWER:
            return (
                <ChatGPTAnswer
                    block={block as BlockChatGptAnswer}
                    index={index}
                    handleMultiCopy={handleMultiCopy}
                    handleGetIndex={handleGetIndex}
                    isShowAddButton={isShowAddButton}
                    onDelete={() => onDeleteStartEnd(index, block.type)}
                    onCopy={() => onCopy(index)}
                    customTitleUI={
                        <div className="flex flex-col w-full gap-1">
                            <div className="flex items-center justify-center w-full gap-[6px]">
                                <div className="flex flex-col justify-end gap-y-[2px] h-[22px]">
                                    <OptionLabel title="AI" arrow className="!w-11" />
                                </div>
                                <span className="text-xs text-white whitespace-nowrap">x 1</span>
                            </div>
                            <span>Answer</span>
                        </div>
                    }
                />
            );
        default:
            return <></>;
    }
}

export default React.memo(BlockItems);
