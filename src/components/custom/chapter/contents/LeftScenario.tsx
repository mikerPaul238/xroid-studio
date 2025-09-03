import React, { Dispatch, SetStateAction, useEffect, useMemo, useState } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import StructureItems from '@src/components/custom/chapter/contents/StructureItem';
import { structureDataAtom, useStructureDataAtom } from '@src/store/atom/structureData.atom';
import { includes } from 'lodash';
import { Chapter, DataStructure, NewDataStructure } from '@src/types/types';
import { useRouter } from 'next/router';
import { structureIdInnChapterAtom } from '@src/store/atom/structureIdsInChapter.atom';
import useStructureData from '@src/hooks/useStructureData';
import AddCreateUroidBLocks from '@src/components/custom/chapter/AddCreateUroidBLocks';
import { Button } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import { KeyboardDoubleArrowUp } from '@mui/icons-material';
import Structures from '@src/pages/structures';
import { openDialogStructAtom } from '@src/store/atom/openDialogStruct.atom';
import { structuresInChapterAtom } from '@src/store/atom/structuresInChapter.atom';
import { readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { Block, Enecolor } from '@src/types/block';
import { InitEnecolor } from '@src/configs/constants';
import { updateGroupStructAndTextInput } from '@src/common/updateGroupStructAndTextInput';
import ModalEnecolors from '@src/components/Structures/Modals/EnecolorsModal';
import AddIcon from '@mui/icons-material/Add';
import { topLeftMenuOpen } from '@src/store/atom/useTopLeftMenuOpen';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import store from 'store';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';
import classNames from 'classnames';
import LookIcon from '@src/components/Icons/LookIcon';
import { Modal } from 'antd';

interface Props {
    chapter: Chapter;
    setChapter: Dispatch<SetStateAction<Chapter>>;
    isFullFieldUroid?: boolean;
    virtuosoRef?: any;
    fixed: boolean;
    blockIndex?: number;
    addNewBlocks?: Block[];
    setAddNewBlocks?: (e: Block[]) => void;
}

function LeftScenario({ chapter, setChapter, isFullFieldUroid, virtuosoRef, fixed }: Props) {
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const router = useRouter();
    const dataStructure = useAtomValue(structureDataAtom);
    const [selectedDataStructure, setSelectedDataStructure] = useState<NewDataStructure[]>([]);
    const setIds = useSetAtom(structureIdInnChapterAtom);
    const dataStructureChapter = useMemo(
        () =>
            dataStructure?.map((item) => {
                if (includes(chapter?.dataStructureIds, item.id)) {
                    return {
                        ...item,
                        isCheckInChapter: true,
                    };
                } else {
                    return {
                        ...item,
                        isCheckInChapter: false,
                    };
                }
            }),
        [dataStructure, chapter?.dataStructureIds]
    );
    const [state, setState] = useState<NewDataStructure[]>(dataStructureChapter);
    const [openDialogStruct, setOpenDialogStruct] = useAtom(openDialogStructAtom);
    const [structureData] = useStructureDataAtom();
    const [ids] = useAtom(structureIdInnChapterAtom);
    const [structureInChapter, setStructureInChapter] = useAtom(structuresInChapterAtom);
    const [draftStructInChapter, setDraftStructInChapter] = useState<DataStructure[]>([]);
    const [blocks, updateBlocks] = useAtom(readWriteBlocksAtom);
    const [openEnecolorDialog, setOpenEnecolorDialog] = useState<boolean>(false);
    const [selectedEnecolor, setSelectedEnecolor] = useState<Enecolor>(null);
    const [enecolor, setEnecolor] = useState<Enecolor>(InitEnecolor);
    const [isCollapsedStruct, setIsCollapsedStruct] = useState<boolean>(false);
    const [isCollapsedUroid, setIsCollapsedUroid] = useState<boolean>(false);
    const [openTopLeftMenu] = useAtom(topLeftMenuOpen);
    const [leftMenus, setLeftMenus] = useState(null);

    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE].includes(studio?.plan);
    }, [studio]);

    const initLeftMenus = useMemo(() => {
        return [
            {
                id: 'データ構造',
                title: 'データ構造',
                onClick: handleCollapseStruct,
                isCollapsed: isCollapsedStruct,
                content: (
                    <div className={'flex flex-col gap-2'}>
                        <Button
                            variant="contained"
                            onClick={handleOpenDialogStruct}
                            startIcon={<AddIcon />}
                            endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                            className={classNames('h-[40px] w-full', {
                                disable: isLooked,
                            })}
                        >
                            ストレージ追加
                        </Button>
                        <div className={'flex flex-col gap-2 max-h-[65vh] overflow-y-auto'}>
                            {selectedDataStructure?.map((item) => {
                                if (!item.isCheckInChapter) return null;
                                return (
                                    <StructureItems
                                        key={item.id}
                                        data={item}
                                        structure={state}
                                        setStructure={setState}
                                        setSelected={setSelectedDataStructure}
                                        setChapter={setChapter}
                                        virtuosoRef={virtuosoRef}
                                    />
                                );
                            })}
                        </div>
                    </div>
                ),
            },
            {
                id: 'Uroid',
                title: 'Uroid',
                onClick: handleCollapseUroid,
                isCollapsed: isCollapsedUroid,
                content: (
                    <div className={'pt-3'}>
                        <AddCreateUroidBLocks
                            chapter={chapter}
                            isFullFieldUroid={isFullFieldUroid}
                            virtuosoRef={virtuosoRef}
                            setChapter={setChapter}
                        />
                    </div>
                ),
            },
        ];
    }, [isCollapsedStruct, isCollapsedUroid, selectedDataStructure, chapter, isFullFieldUroid, state, virtuosoRef]);

    useEffect(() => {
        let s = store.get('leftMenus');
        if (s) {
            const c = s.map((x) => {
                const find = initLeftMenus.find((y) => y.id === x);
                return { ...find, title: x, id: x, isCollapsed: false };
            });
            return setLeftMenus(c);
        }
        setLeftMenus(initLeftMenus);
        const n = initLeftMenus.map((x) => x.id);
        store.set('leftMenus', n);
    }, [initLeftMenus]);

    useStructureData();

    useEffect(() => {
        const structureInChapter =
            structureData
                ?.map((struct) => {
                    if (includes(ids, struct.id)) return struct;
                })
                .filter((item) => item !== undefined) || [];
        setStructureInChapter(structureInChapter);
    }, [structureData, ids]);

    useEffect(() => {
        setDraftStructInChapter(structureInChapter);
    }, [structureInChapter]);

    useEffect(() => {
        setState(dataStructureChapter);
    }, [dataStructureChapter]);

    useEffect(() => {
        const selectedDataStructure = dataStructureChapter?.filter((item) => item.isCheckInChapter) || [];
        setSelectedDataStructure(selectedDataStructure);
    }, [dataStructureChapter]);

    useEffect(() => {
        if (chapter?.dataStructureIds) setIds(chapter?.dataStructureIds);
        else setIds([]);
    }, [chapter?.dataStructureIds]);

    const handleSubmit = (e) => {
        e.stopPropagation();
        const dataStructureIds = draftStructInChapter?.map((item) => item.id);
        setChapter?.({ dataStructureIds });
        setStructureInChapter(draftStructInChapter);
        updateGroupStructAndTextInput({ blocks, updateBlocks, draftStructInChapter, structureInChapter });
        setOpenDialogStruct(false);
    };

    function goToStructurePage() {
        if (isLooked) return;
        router.push('/structures/').then((e) => (window['isDirtyChapter'] = false));
    }

    const handleClose = (e?) => {
        e?.stopPropagation();
        setDraftStructInChapter(structureInChapter);
        setOpenDialogStruct(false);
    };

    function handleOpenDialogStruct() {
        if (isLooked) return;
        setOpenDialogStruct(true);
    }

    function handleCollapseStruct() {
        setLeftMenus((prevLeftMenus) => {
            const index = prevLeftMenus.findIndex((x) => x.id === 'データ構造');
            if (index === -1) return prevLeftMenus;
            const _leftMenus = [...prevLeftMenus];
            _leftMenus[index].isCollapsed = !prevLeftMenus[index].isCollapsed;
            return _leftMenus;
        });
    }

    function handleCollapseUroid() {
        setLeftMenus((prevLeftMenus) => {
            const index = prevLeftMenus.findIndex((x) => x.id === 'Uroid');
            if (index === -1) return prevLeftMenus;
            const _leftMenus = [...prevLeftMenus];
            _leftMenus[index].isCollapsed = !prevLeftMenus[index].isCollapsed;
            return _leftMenus;
        });
    }

    const onDragEnd = (result: any) => {
        if (!result.destination) return;
        const [reorderedItem] = leftMenus.splice(result.source.index, 1);
        leftMenus.splice(result.destination.index, 0, reorderedItem);
        setLeftMenus(leftMenus);
        const c = leftMenus.map((x) => x.id);
        store.set('leftMenus', c);
    };

    return (
        //*TODO: add type for block.data (if customer want to change logic)
        <div
            className={classNames(
                `bg-white w-full px-2 ${fixed && 'fixed top-[74px] w-60 max-h-[90vh] overflow-y-auto'} ${fixed && openTopLeftMenu && ''}`
            )}
        >
            <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="leftMenu">
                    {(provided) => (
                        <div {...provided.droppableProps} ref={provided.innerRef}>
                            {leftMenus?.map((i, index: number) => {
                                if (chapter?.chapterType !== 'createURoid' && i.id === 'Uroid') return null;
                                return (
                                    <Draggable key={i.id + index} draggableId={i.id} index={index}>
                                        {(provided) => (
                                            <div
                                                {...provided.draggableProps}
                                                {...provided.dragHandleProps}
                                                ref={provided.innerRef}
                                            >
                                                <div className={`flex w-full justify-end items-center`}>
                                                    <div className={'font-bold'}>{i.title}</div>
                                                    <IconButton onClick={i.onClick}>
                                                        {i.isCollapsed ? (
                                                            <KeyboardDoubleArrowUp className={'rotate-180'} />
                                                        ) : (
                                                            <KeyboardDoubleArrowUp />
                                                        )}
                                                    </IconButton>
                                                </div>
                                                {!i.isCollapsed && i.content}
                                            </div>
                                        )}
                                    </Draggable>
                                );
                            })}
                            {provided.placeholder}
                        </div>
                    )}
                </Droppable>
            </DragDropContext>
            <Modal
                centered
                width={'90vw'}
                open={openDialogStruct}
                onCancel={() => setOpenDialogStruct(false)}
                onOk={handleSubmit}
                title="データ構造"
                bodyStyle={{
                    maxHeight: '70vh',
                    overflowY: 'auto',
                }}
                className="mt-[90px]"
            >
                <Structures
                    draftSelectedStructures={draftStructInChapter}
                    setDraftSelectedStructures={setDraftStructInChapter}
                    structureInChapter={structureInChapter}
                    inChapter={true}
                />
            </Modal>
            <ModalEnecolors
                chapter={chapter}
                setChapter={setChapter}
                openEnecolorDialog={openEnecolorDialog}
                setOpenEnecolorDialog={setOpenEnecolorDialog}
                enecolor={enecolor}
                selectedEnecolor={selectedEnecolor}
                setEnecolor={setEnecolor}
                setSelectedEnecolor={setSelectedEnecolor}
            />
        </div>
    );
}

export default LeftScenario;
