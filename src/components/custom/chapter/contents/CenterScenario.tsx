import React, { MutableRefObject, SetStateAction, useCallback, useEffect, useMemo, useState } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import {
    DragDropContext,
    Draggable,
    type DraggableProvided,
    type DraggableRubric,
    type DraggableStateSnapshot,
    Droppable,
    type DroppableProvided,
} from 'react-beautiful-dnd';
import { cloneDeep, isEqual, orderBy, uniqWith } from 'lodash';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { getId } from '@src/common/getId';
import useStructureData from '@src/hooks/useStructureData';
import { structureIdInnChapterAtom } from '@src/store/atom/structureIdsInChapter.atom';
import { Chapter } from '@src/types/types';
import { selectedBlocksAtom } from '@src/store/atom/selectedBlocks.atom';
import Modal from '@src/components/custom/Modal';
import RightScenario from '@src/components/custom/chapter/contents/RightScenario';
import { useRouter } from 'next/router';
import { mapDataToAddIndex } from '@src/common/mapDataToAddIndex';
import { selectedBlocksAddAtIndexAtom } from '@src/store/atom/selectedBlocksAddAtIndex.atom';
import { selectedCharacterInContentAtom } from '@src/store/atom/selectedCharacterInContent.atom';
import { Virtuoso } from 'react-virtuoso';
import { CircularProgress, Button } from '@mui/material';
import DraggableBlock from '@src/components/custom/chapter/contents/component/DraggableBlock';
import { Block, BlockURoidThumbnail } from '@src/types/block';
import { getCharInBlock } from '@src/common/getCharInBlock';
import { onDeleteCouple } from '@src/common/onDeleteStartEnd';
import { checkTimerTriggerPosition } from '@src/common/checkTimerTriggerPosition';
import { checkPositionSlide } from '@src/common/checkPositionSlide';
import { checkPositionMovingOneSlide } from '@src/common/checkPositionMovingOneSlide';
import ActionModalChild from '@src/components/custom/ActionModalChild';
import { toast } from 'react-toastify';
import {
    PRELOADING,
    AI_ALL_TYPES,
    PROMPT_ANSWER_TYPES,
    PROMPT_TYPES,
    UROID_DEFAULTIMAGE,
    UROID_THUMB,
    SYSTEM_PROMPT,
} from '@src/configs/constants';
import { disableChatGPTVersion } from '@src/common/checkDisableGPTVersion';
import { isFocusNewBlocks } from '@src/store/atom/isFocusNewBlocks';
import { disableSoundAtom } from '@src/store/atom/disableSound.atom';
import { addCoupleSlideToBlockSelection } from '@src/common/addCoupleSlideToBlockSelection';
import { ColorPickerAtom } from '@src/components/custom/chapter/ColorPicker';
import { preLoadingAtom } from '@src/store/atom/preLoading.atom';
import CharacterPromptModal from '../CharacterPromptModal';
import axios from 'axios';
import { convertStringToBlocks } from '@src/utils/blocks/convertToBlocks';
import { Popover } from 'antd';
import { Input } from 'antd';
const { TextArea } = Input;
import { Button as ButtonAntd } from 'antd';
import ExpiredWarningmModal from '@src/components/AIVersions/Modals/ExpiredWarningmModal';
import { VERSION_WARNING_KEY_LOCAL } from '@src/constants/llmModels';
import store from 'store';

// eslint-disable-next-line react/display-name
const HeightPreservingWrapper = React.memo(({ children, ...props }: any) => {
    return (
        // the height is necessary to prevent the item container from collapsing, which confuses Virtuoso measurements
        // @ts-ignore
        <div {...props} style={{ '--data-known-size': `${props['data-known-size']}px` }}>
            {children}
        </div>
    );
});

type props = {
    chapter?: Chapter;
    loading?: boolean;
    blocks?: Block[];
    setBlocks?: React.Dispatch<SetStateAction<Block[]>>;
    virtuosoRef?: MutableRefObject<any>;
    isHistory?: boolean;
};

function CenterScenario({ chapter, loading, blocks, setBlocks, virtuosoRef, isHistory = false }: props) {
    useStructureData();
    const [ids] = useAtom(structureIdInnChapterAtom);
    const [hoveredItemIdx, setHoveredItemIdx] = React.useState(null);
    const [blocksSelection, setBlocksSelection] = useAtom(selectedBlocksAtom);
    const [selectedBlocksInChapterId, setSelectedBlocksInChapterId] = useState<string>('');
    const [isShowModal, setIsShowModal] = useState<boolean>(false);
    const [, setIsFocusBlocks] = useAtom(isFocusNewBlocks);
    const [blockIndex, setBlockIndex] = useState<number>(null);
    const [addNewBlocks, setAddNewBlocks] = useAtom(selectedBlocksAddAtIndexAtom);
    const selectedCharsInContent = useAtomValue(selectedCharacterInContentAtom);
    const [audio, setAudio] = useState(new Audio());
    const [disableSound] = useAtom(disableSoundAtom);
    const [activePlayer, setActivePlayer] = useState<any>(null);
    const [, setCountPreLoading] = useAtom(preLoadingAtom);
    const [assistantCommand, setAssistantCommand] = useState<string>('');
    const [assistantAnchor, setAssistantAnchor] = React.useState<boolean>(false);
    const [assistantLoading, setAssistantLoading] = React.useState<boolean>(false);

    useEffect(() => {
        if (addNewBlocks?.length) {
            setIsFocusBlocks(true);
            return;
        }
    }, [addNewBlocks?.length]);

    useEffect(() => {
        if (blocks?.length > 0) {
            const countPreLoading = blocks?.filter((block) => block?.type === PRELOADING).length;
            setCountPreLoading(countPreLoading);
        }
    }, [blocks]);

    useEffect(() => {
        if (addNewBlocks?.length > 0) {
            const countPreLoading = addNewBlocks?.filter((block) => block?.type === PRELOADING).length;
            setCountPreLoading(countPreLoading);
        } else if (addNewBlocks?.length == 0) {
            const countPreLoading = blocks?.filter((block) => block?.type === PRELOADING).length;
            if (countPreLoading) {
                setCountPreLoading(countPreLoading);
            } else {
                setCountPreLoading(0);
            }
        }
    }, [addNewBlocks]);

    useEffect(() => {
        if (selectedBlocksInChapterId !== chapter?.id) {
            const newBlocksSelection: Block[] = [];
            blocksSelection.length &&
                blocksSelection?.forEach((item, index) => {
                    newBlocksSelection.push({
                        ...item,
                        index: index,
                        characters: getCharInBlock(selectedCharsInContent),
                    });
                });
            setBlocksSelection(newBlocksSelection);
        }
    }, [chapter?.id, selectedCharsInContent]);

    const onDelete = useCallback(
        (index: number) => {
            let arr = cloneDeep(blocks);
            let block = arr[index];
            if (block?.type === UROID_DEFAULTIMAGE) {
                const uroidThumb = arr.find((item) => item.type === UROID_THUMB) as BlockURoidThumbnail;
                if (uroidThumb) uroidThumb.data.thumbUrl = '';
            }
            arr.splice(index, 1);
            const _arr = arr?.filter((item, index) => {
                if (!item?.showSlideId || item?.showSlideId !== block?.showSlideId) {
                    return { ...item, index: index };
                }
            });
            _arr.forEach((item, index) => (item.index = index));
            setBlocks(_arr);
        },
        [blocks]
    );

    const onDeleteStartEnd = useCallback(
        (index: any, type: string) => {
            onDeleteCouple(index, type, blocks, setBlocks);
        },
        [blocks]
    );

    const nearestBlock = (type: string, currentIndex: number, array: Block[]) => {
        for (let i = currentIndex - 1; i >= 0; i--) {
            if (array[i].type === type) {
                return array[i];
            }
        }
        return null;
    };

    const nearestPromptBlock = (types: string[], currentIndex: number, array: Block[]) => {
        for (let i = currentIndex - 1; i >= 0; i--) {
            if (types.includes(array[i].type)) {
                return array[i];
            }
        }
        return null;
    };
    const nearestChatGPTChatGPTAnswerBlock = (type: string, currentIndex: number, array: Block[]) => {
        if (AI_ALL_TYPES.includes(type)) {
            for (let i = currentIndex + 1; i < array.length; i++) {
                if (PROMPT_ANSWER_TYPES.includes(array[i].type)) {
                    return array[i];
                }
            }
        }
        return null;
    };

    const onDragEnd = (result: any) => {
        if (!result.destination) return;
        const _blocks: Block[] = blocks?.map((item, index) => {
            return { ...item, index: index };
        });
        let items = cloneDeep(_blocks);
        let desIndex = result.destination.index;
        const type = items[result.destination.index].type;
        if (result.destination.index == 0 && type == 'control') return;
        const sourceType = items[result.source.index]?.type;
        const nearestPrompt = nearestPromptBlock(PROMPT_TYPES, result.source.index, items);
        const nearestChatGPTAnswerBlock = nearestChatGPTChatGPTAnswerBlock(
            items[result.source.index].type,
            result.source.index,
            items
        );
        if (PROMPT_ANSWER_TYPES.includes(sourceType)) {
            if (desIndex <= nearestPrompt?.index) {
                toast.error('GPTの回答ブロックをプロンプトブロックの下に設定してください。');
                return;
            }
        }
        // if (desIndex < 3) {
        //   toast.error('ブロックを最初の 3 つの位置にドラッグできません');
        //   return;
        // }

        if (
            desIndex >= nearestChatGPTAnswerBlock?.index ||
            (desIndex >= nearestChatGPTAnswerBlock?.index && desIndex <= nearestPrompt?.index)
        ) {
            toast.error('GPTの回答ブロックをプロンプトブロックの下に設定してください。');
            return;
        }

        if (!blocksSelection.length) {
            // moving one
            checkPositionMovingOneSlide(_blocks, result, items);
        } else {
            //moving many
            if (blocksSelection?.length) {
                checkPositionSlide(blocksSelection, _blocks, result, items);
            } else {
                items = items?.filter((i) => !blocksSelection?.find((e) => e.id === i.id));
                items.splice(result.destination.index, 0, ...orderBy(blocksSelection, ['index'], ['asc']));
            }
            setBlocksSelection([]);
        }
        const _items = items?.map((item, index) => {
            if (item?.type === 'control') return item;
            const nearestControlBlock = nearestBlock('control', index, items);
            if (nearestControlBlock)
                item.characters = nearestControlBlock?.characters.map((c) => {
                    const char = item?.characters?.find((ch) => ch.id === c.id);
                    if (char) return { ...char, isAction: c.isAction, position: c.position };
                    return c;
                });
            return {
                ...item,
                index: index,
            };
        });
        return setBlocks(_items);
    };
    const onCopy = useCallback(
        (index: number) => {
            let block = cloneDeep(blocks[index]);
            let prompt = {} as Block;
            let promptAnswer = {} as Block;
            for (let i = index; i < blocks.length; i++) {
                if (PROMPT_ANSWER_TYPES.includes(blocks[i].type)) {
                    promptAnswer = blocks[i];
                    break;
                }
            }
            for (let i = index; i >= 0; i--) {
                if (PROMPT_TYPES.includes(blocks[i].type)) {
                    prompt = blocks[i];
                    break;
                }
            }
            const selectedIndex = () => {
                if (PROMPT_ANSWER_TYPES.includes(block.type)) return index + 1;
                if (PROMPT_TYPES.includes(block.type))
                    return blocks?.findIndex((item) => item.id === promptAnswer?.id) + 1;
            };
            if (AI_ALL_TYPES.includes(block?.type) && block.type !== SYSTEM_PROMPT) {
                if (selectedIndex()) {
                    blocks.splice(
                        selectedIndex(),
                        0,
                        { ...prompt, id: getId('block_', 10) },
                        { ...promptAnswer, id: getId('block_', 10) }
                    );
                }
            } else {
                blocks.splice(index, 0, { ...block, id: getId('block_', 10) });
            }
            const _block = blocks?.map((item, index) => {
                return { ...item, index: index };
            });
            const newBlocks = JSON.parse(JSON.stringify(_block));
            setBlocks(newBlocks);
        },
        [blocks]
    );

    const handleItemSelection = useCallback(
        (itemId, event) => {
            const { shiftKey, ctrlKey, metaKey } = event;
            const isMultipleSelectionKeyPressed = shiftKey || ctrlKey || metaKey;
            if (isMultipleSelectionKeyPressed) event.preventDefault();
            if (!isMultipleSelectionKeyPressed) {
                setBlocksSelection([]);
                return;
            }
            let cloneBlock = blocks?.map((e, idx) => {
                return { ...e, index: idx };
            });
            if (shiftKey) {
                const startIndex = blocks?.findIndex((item) => item.id === blocksSelection[0]?.id);
                const endIndex = blocks?.findIndex((item) => item.id === itemId);
                const selectedItems = blocks?.slice(Math.min(startIndex, endIndex), Math.max(startIndex, endIndex));
                setBlocksSelection(selectedItems);
                selectedItems.forEach((selectedItem) => {
                    addCoupleSlideToBlockSelection(selectedItem, cloneBlock, setBlocksSelection);
                });
                setBlocksSelection((prev) => orderBy(prev, ['index'], ['asc']));
            }

            if (isMultipleSelectionKeyPressed) {
                const selectedItem = cloneBlock?.find((item) => item.id === itemId);
                const selectedItemsSet = new Set(blocksSelection?.map((item) => item.id));

                if (selectedItemsSet.has(itemId)) {
                    // Deselect the item
                    const newSelection = blocksSelection?.filter((item) => item.id !== itemId);
                    setBlocksSelection(newSelection);
                } else {
                    // Select the item
                    addCoupleSlideToBlockSelection(selectedItem, cloneBlock, setBlocksSelection);
                    setBlocksSelection((prev) =>
                        orderBy(uniqWith([...prev, selectedItem], isEqual), ['index'], ['asc'])
                    );
                }
            } else {
                const selectedItem = cloneBlock?.find((item) => item.id === itemId);
                setBlocksSelection([selectedItem]);
            }
            setSelectedBlocksInChapterId(chapter?.id);
        },
        [blocks, blocksSelection, chapter?.id]
    );

    const handleGetIndex = useCallback((index) => {
        setHoveredItemIdx(index);
    }, []);

    const handlePaste = (type) => {
        const _block = blocks.map((item, index) => {
            return { ...item, index: index };
        });
        const selectedBlocks = _block?.filter((item) =>
            blocksSelection?.find((selectedItem) => selectedItem.id === item.id)
        );
        const _selectedBlocks = selectedBlocks?.map((item) => {
            let cloneData = { ...item, id: getId('block_', 10) };
            if (item?.type === 'slide' || item?.type === 'show_slide')
                cloneData = {
                    showSlideId: item?.showSlideId || '',
                    ...item,
                    id: getId('block_', 10),
                };
            return cloneData;
        });

        if (hoveredItemIdx === undefined) return;
        let addedBlocks = chapter?.id === selectedBlocksInChapterId ? _selectedBlocks : blocksSelection;

        if (hoveredItemIdx === blocks.length - 1 && type === 'bottom') {
            setBlocks(
                [..._block, ...cloneDeep(addedBlocks)]?.map((item, index) => {
                    return { ...item, index: index };
                })
            );
        } else if (hoveredItemIdx === 0 && type === 'top') {
            setBlocks(
                [...cloneDeep(addedBlocks), ..._block]?.map((item, index) => {
                    return { ...item, index: index };
                })
            );
        } else if (hoveredItemIdx === 0 && blocks[0]?.type === 'control' && type === 'top') {
            return;
        } else {
            let newDataBlocks: Block[] = [..._block];
            newDataBlocks.splice(hoveredItemIdx + 1, 0, ...cloneDeep(addedBlocks));
            setBlocks(
                newDataBlocks?.map((item, index) => {
                    return { ...item, index: index };
                })
            );
        }
    };
    const handleAddNewBlock = useCallback((type, index) => {
        setBlockIndex(index);
        setIsShowModal(true);
    }, []);

    const onAddBlocks = useCallback(() => {
        const _blocks = cloneDeep(blocks);
        _blocks.splice(blockIndex + 1, 0, ...addNewBlocks);
        setBlocks(mapDataToAddIndex(_blocks));
        setIsShowModal(false);
        setBlockIndex(null);

        setTimeout(() => {
            setAddNewBlocks([]);
            setIsFocusBlocks(false);
        }, 3000);
    }, [blocks, blockIndex, addNewBlocks]);

    const isMultiSelect = blocksSelection?.length > 0;

    const handleMultiCopy = useCallback(
        (index: number, type: string) => {
            if (isMultiSelect) return handlePaste(type);
            handleAddNewBlock(type, index);
        },
        [handlePaste, handleAddNewBlock, isMultiSelect]
    );

    const isTimeTriggerBetweenStartAndEnd = useMemo(() => {
        return checkTimerTriggerPosition(blocks, blockIndex);
    }, [blocks, blockIndex]);

    const handleDeleteSelectedBlock = useCallback(
        (index: number) => {
            const _addNewBlocks = cloneDeep(addNewBlocks);
            if (PROMPT_ANSWER_TYPES.includes(_addNewBlocks[index]?.type)) {
                _addNewBlocks.splice(index - 1, 2);
            } else if (PROMPT_TYPES.includes(_addNewBlocks[index]?.type)) {
                _addNewBlocks.splice(index, 2);
            } else {
                _addNewBlocks.splice(index, 1);
            }
            setAddNewBlocks(_addNewBlocks);
        },
        [addNewBlocks, blockIndex]
    );

    const handlePlay = (player: any) => {
        if (activePlayer && activePlayer !== player) {
            if (typeof activePlayer.getInternalPlayer()?.pauseVideo === 'function') {
                activePlayer.getInternalPlayer().pauseVideo();
            }
            if (typeof activePlayer.getInternalPlayer()?.pause === 'function') {
                activePlayer.getInternalPlayer().pause();
            }
        }
        setActivePlayer(player);
    };
    const [atomColorPicker] = useAtom(ColorPickerAtom);

    const handleAssistantCommand = () => {
        setAssistantLoading(true);
        axios
            .post('https://mentoroid-api-stg.geniam.com/client/make-chapter-with-ai', { content: assistantCommand })
            .then((res) => {
                const blocksString = res.data.data.blocks;
                const blocksStructure = convertStringToBlocks(blocksString);
                let innormalizedBlocks = [];

                blocksStructure.some((b, i) => {
                    const newBlock = {
                        id: getId('block_', 10),
                        characters: [],
                        index: i,
                        audioName: '',
                        audioUrl: '',
                        delayTime: 1,
                        imageUrl: '',
                        isDeleted: false,
                        isHidden: false,
                        isShowLog: false,
                        previewAudioUrl: '',
                        ...b,
                    };
                    innormalizedBlocks.push(newBlock);
                });

                setBlocks(innormalizedBlocks);
            })
            .finally(() => {
                setAssistantLoading(false);
                setAssistantAnchor(false);
            });
    };

    const handleOpenChange = (newOpen: boolean) => {
        setAssistantAnchor(newOpen);
    };

    useEffect(() => {
        return () => {
            store.set(VERSION_WARNING_KEY_LOCAL, false);
        };
    }, [chapter?.id]);

    return (
        <div className={`flex ${!isHistory ? 'min-h-screen' : ''} w-full`}>
            <ExpiredWarningmModal />
            <div className={'min-w-max px-2 bg-white rounded-md w-full'}>
                <div className={'flex gap-2 pt-1'}>
                    <div className={'flex-1 text-center m-auto font-bold'}>シナリオ内容(Sum: {blocks?.length})</div>
                </div>
                <hr />
                <Popover
                    content={
                        <div className="flex flex-col p-1 w-100">
                            <TextArea
                                placeholder="どんなシナリオを作って欲しいでしょうか？"
                                rows={4}
                                allowClear
                                onChange={(e) => setAssistantCommand(e.target.value)}
                            />
                            <ButtonAntd
                                className="w-[150px] my-[10px] mx-auto"
                                type="primary"
                                loading={assistantLoading}
                                onClick={handleAssistantCommand}
                                disabled={!assistantCommand.length}
                            >
                                頼む
                            </ButtonAntd>
                            <span className="text-rose-600">
                                ※シナリオ内のブロックがすべて消えて新しく作り直されます。
                            </span>
                        </div>
                    }
                    title=""
                    trigger="click"
                    placement="bottom"
                    open={assistantAnchor}
                    onOpenChange={handleOpenChange}
                >
                    <Button startIcon={<AutoAwesomeIcon />} color="secondary" variant="outlined" size="large">
                        AIで楽にシナリオを作ろう！
                    </Button>
                </Popover>

                <div className={'pt-2 max-h-full overflow-x-auto pb-52'}>
                    {(loading || (!loading && !blocks)) && <CircularProgress className={'flex mx-auto mt-5'} />}
                    {!loading && blocks?.length > 0 && (
                        <DragDropContext onDragEnd={onDragEnd}>
                            <Droppable
                                droppableId="items"
                                mode="virtual"
                                renderClone={(
                                    provided: DraggableProvided,
                                    snapshot: DraggableStateSnapshot,
                                    rubric: DraggableRubric
                                ) => (
                                    <DraggableBlock
                                        provided={provided}
                                        isDragging={snapshot.isDragging}
                                        block={blocks[rubric.source.index]}
                                        index={rubric.source.index}
                                        blocksSelection={blocksSelection}
                                        handleItemSelection={handleItemSelection}
                                        chapter={chapter}
                                        ids={ids}
                                        onDeleteStartEnd={onDeleteStartEnd}
                                        handleGetIndex={handleGetIndex}
                                        handleMultiCopy={(type) => handleMultiCopy(rubric.source.index, type)}
                                        isHistory={isHistory}
                                        onCopy={onCopy}
                                        onDelete={onDelete}
                                        audio={audio}
                                        setAudio={setAudio}
                                        disableSound={disableSound}
                                        handlePlay={handlePlay}
                                    />
                                )}
                            >
                                {(provided: DroppableProvided, snapshot: DraggableStateSnapshot) => {
                                    return (
                                        <div ref={provided.innerRef}>
                                            <Virtuoso
                                                className={`${isHistory ? 'h-[700px]' : ''}`}
                                                ref={virtuosoRef}
                                                useWindowScroll={!isHistory}
                                                overscan={1800}
                                                components={{
                                                    Item: HeightPreservingWrapper,
                                                }}
                                                data={blocks}
                                                itemContent={(index, block) => {
                                                    return (
                                                        <Draggable
                                                            className=""
                                                            key={block?.id + index}
                                                            draggableId={block?.id}
                                                            index={index}
                                                            isDragDisabled={
                                                                atomColorPicker ||
                                                                (block?.type === 'control' && index === 0)
                                                            }
                                                        >
                                                            {(
                                                                provided: DraggableProvided,
                                                                snapshot: DraggableStateSnapshot
                                                            ) => (
                                                                <DraggableBlock
                                                                    provided={provided}
                                                                    block={block}
                                                                    isDragging={snapshot.isDragging}
                                                                    index={index}
                                                                    blocksSelection={blocksSelection}
                                                                    handleItemSelection={handleItemSelection}
                                                                    onDelete={onDelete}
                                                                    onCopy={onCopy}
                                                                    chapter={chapter}
                                                                    ids={ids}
                                                                    onDeleteStartEnd={onDeleteStartEnd}
                                                                    handleGetIndex={handleGetIndex}
                                                                    handleMultiCopy={(type) =>
                                                                        handleMultiCopy(index, type)
                                                                    }
                                                                    isHistory={isHistory}
                                                                    audio={audio}
                                                                    setAudio={setAudio}
                                                                    disableSound={disableSound}
                                                                    handlePlay={handlePlay}
                                                                />
                                                            )}
                                                        </Draggable>
                                                    );
                                                }}
                                            />
                                            <style
                                                dangerouslySetInnerHTML={{
                                                    __html: `
                                                        [data-known-size]:empty {
                                                            height: var(--data-known-size);
                                                        }
                                                    `,
                                                }}
                                            />
                                        </div>
                                    );
                                }}
                            </Droppable>
                        </DragDropContext>
                    )}
                </div>
            </div>
            {
                <Modal
                    open={isShowModal}
                    setOpen={setIsShowModal}
                    title={'ブロックを選択'}
                    btnSubmit={'選択したブロックを挿入する'}
                    size={'md'}
                    actionPosition={'between'}
                    isChapterStruct={false}
                    handleClose={() => {
                        setAddNewBlocks([]);
                        setBlockIndex(null);
                        setIsShowModal(false);
                    }}
                    actionChildren={
                        <ActionModalChild
                            addNewBlocks={addNewBlocks}
                            handleDeleteSelectedBlock={handleDeleteSelectedBlock}
                        />
                    }
                    onSubmit={onAddBlocks}
                >
                    <div className={'w-full h-full'}>
                        <RightScenario
                            checkTimeTrigger={isTimeTriggerBetweenStartAndEnd}
                            blockIndex={blockIndex}
                            isShowModal={isShowModal}
                            addNewBlocks={addNewBlocks}
                            setAddNewBlocks={setAddNewBlocks}
                            disableGPTVersion={disableChatGPTVersion(addNewBlocks)}
                        />
                    </div>
                </Modal>
            }

            <CharacterPromptModal />
        </div>
    );
}

export default React.memo(CenterScenario);
