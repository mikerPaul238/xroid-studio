import React, { SetStateAction, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { getDataStructure, resetDataStructureList } from '@src/common/commonApis/dataStructure';
import { cloneDeep, isEqual, sortBy } from 'lodash';
import { getId } from '@src/common/getId';
import LinearProgress from '@mui/material/LinearProgress';
import SideBarRight from '@src/components/Layout/Sidebar/SideBarRight';
import { useAtom } from 'jotai';
import { structFoldersAtom } from '@src/store/atom/folders.atom';
import { selectedStructureFolderAtom } from '@src/store/atom/selectedFolder.atom';
import useGetStructFolders from '@src/hooks/useGetStructFolders';
import { ListManager } from 'react-beautiful-dnd-grid';
import { useWindowSize } from '@src/hooks/useWindowSize';
import { handleSubmitStructures } from '@src/common/handleSubmitStructures';
import { checkValidateStructures } from '@src/common/checkValidateStructures';
import { DataStructure } from '@src/types/types';
import { listDataStructureNoSnapAtom } from '@src/store/atom/listDataStructureNoSnapAtom';
import { listDataStructureOldAtom } from '@src/store/atom/listDataStructureOld.atom';
import { useStructureDataAtom } from '@src/store/atom/structureData.atom';
import ModalEnecolors from '@src/components/Structures/Modals/EnecolorsModal';
import { Enecolor } from '@src/types/block';
import { InitEnecolor } from '@src/configs/constants';
import useEnecolors from '@src/hooks/useEnecolors';
import useAdminEnecolors from '@src/hooks/useAdminEnecolor';
import { useGetAllUserEnecolor } from '@src/hooks/useGetAllUserEnecolor';
import EditorStructureModal from '@src/components/Structures/Modals/EditorStructureModal';
import StructureItem from '@src/components/Structures/Partials/StructureItem';
import { NextSeo } from 'next-seo';
import DeleteConfirmModal from '@src/components/Common/Modals/DeleteConfirmModal';
import { toast } from 'react-toastify';
import classNames from 'classnames';

interface Props {
    draftSelectedStructures: DataStructure[];
    setDraftSelectedStructures: React.Dispatch<SetStateAction<DataStructure[]>>;
    structureInChapter: DataStructure[];
    inChapter?: boolean;
}

function Structures(props: Props) {
    const { inChapter, draftSelectedStructures, structureInChapter, setDraftSelectedStructures } = props;
    useGetStructFolders();
    const inputRefs = useRef<any[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [listDataStructure, setListDataStructure] = useAtom(listDataStructureNoSnapAtom);
    const [listStructureSnapshot, setListStructureSnapshot] = useStructureDataAtom();
    const [listDataStructureOld, setListDataStructureOld] = useAtom(listDataStructureOldAtom);
    const [selectedStructFolder, setSelectedStructFolder] = useAtom(selectedStructureFolderAtom);
    const listDataStructureByFolderIdSnapShot = useMemo(
        () => listStructureSnapshot?.filter((x) => x.folderId === selectedStructFolder?.id),
        [listStructureSnapshot, selectedStructFolder?.id]
    );
    const [idValidate, setIdValidate] = useState<string[]>([]);
    const [confirmDeleteAll, setConfirmDeleteAll] = useState<boolean>(false);
    const [confirmResetAll, setConfirmResetAll] = useState<boolean>(false);
    const [selectedData, setSelectedData] = useState<DataStructure>({});
    const [structFolders, setStructFolders] = useAtom(structFoldersAtom);
    const size = useWindowSize();
    const [maxItems, setMaxItems] = useState<number>(0);
    const [openEnecolorDialog, setOpenEnecolorDialog] = useState<boolean>(false);
    const [selectedEnecolor, setSelectedEnecolor] = useState<Enecolor>(null);
    const [enecolors, setEnecolors] = useState<Enecolor>(InitEnecolor);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const showModal = (open: boolean) => {
        setIsModalOpen(open);
    };
    useEnecolors();
    const { adminEnecolors } = useAdminEnecolors();
    useGetAllUserEnecolor(adminEnecolors);

    useEffect(() => {
        getListDataStructure().then();
    }, [selectedStructFolder?.id]);
    useEffect(() => {
        if (size?.width >= 1800) return setMaxItems(8);
        if (size?.width >= 1668 && size?.width < 1800) return setMaxItems(7);
        if (size?.width >= 1498 && size?.width < 1668) return setMaxItems(6);
        if (size?.width >= 1280 && size?.width < 1498) return setMaxItems(5);
        if (size?.width >= 1130 && size?.width < 1280) return setMaxItems(4);
        if (size?.width >= 928 && size?.width < 1130) return setMaxItems(3);
        if (size?.width >= 768 && size?.width < 928) return setMaxItems(2);
        if (size?.width < 768) return setMaxItems(1);
    }, [size?.width]);

    function scrollLeft() {
        const outsider = document.getElementById('outsider');
        const distance = (listDataStructure.length + 1) * 300;
        outsider?.scrollBy({
            left: distance,
            behavior: 'smooth',
        });
    }

    const getListDataStructure = async () => {
        setIsLoading(true);
        try {
            let data = await getDataStructure(selectedStructFolder?.id);
            let dataSort = sortBy(data?.dataStructures, ['index'], ['asc']);
            setListDataStructure(dataSort);
            setListDataStructureOld(dataSort);
        } catch (err) {
            console.log(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddStructure = (value) => {
        showModal(false);
        const newData = cloneDeep(listDataStructure);
        newData.push({
            id: getId('storage_', 10),
            name: value.name,
            items: [],
            index: newData.length,
        });
        handleSubmitStructures({
            setIsLoading,
            listDataStructureOld,
            getListDataStructure,
            listDataStructure: newData,
            checkValidate: () => checkValidateStructures({ listDataStructure: newData, setIdValidate }),
            selectedStructFolderId: selectedStructFolder?.id,
        });
        setTimeout(() => {
            scrollLeft();
        });
    };

    const onDragEnd = (sourceIndex, destinationIndex) => {
        const _listDataStructure = cloneDeep(listDataStructure);
        const [reorderedItem] = _listDataStructure.splice(sourceIndex, 1);
        _listDataStructure.splice(destinationIndex, 0, reorderedItem);
        if (!isEqual(_listDataStructure, listDataStructureOld)) {
            const listAfterDragAndDrop = _listDataStructure.map((item, idx) => ({
                ...item,
                index: idx,
            }));
            setListDataStructure(listAfterDragAndDrop);
        } else {
            setListDataStructure(_listDataStructure);
        }
    };

    const onDelete = (dataStructure: DataStructure) => {
        setConfirmDeleteAll(true);
        setSelectedData(dataStructure);
    };

    const onReset = (dataStructure: DataStructure) => {
        setConfirmResetAll(true);
        setSelectedData(dataStructure);
    };

    const onCopy = (data: DataStructure) => {
        const _structure = cloneDeep(listDataStructure);
        const idx = _structure.findIndex((item) => item.id === data.id);
        if (idx === -1) return;
        const copyData = cloneDeep(_structure[idx]);
        copyData.id = getId('dataStructure_', 10);
        copyData.name = `${copyData.name} - コピー`;
        copyData.items.forEach((item) => {
            item.id = getId('storageItem_', 10);
        });
        _structure.splice(idx + 1, 0, copyData);
        setListDataStructure(
            _structure?.map((item: any, index: number) => {
                return {
                    ...item,
                    index: index,
                };
            })
        );
    };

    const handleDeleteStructure = () => {
        const _structure = cloneDeep(listDataStructure);
        const _structureOld = cloneDeep(listDataStructureOld);
        const idx = _structure.findIndex((item) => item.id === selectedData.id);
        if (idx === -1) return;
        const idxOld = _structureOld.findIndex((item) => item.id === selectedData.id);
        if (idxOld === -1) {
            _structure.splice(idxOld, 1);
        } else {
            _structure[idx].isDeleted = true;
        }
        setListDataStructure(_structure);
        setConfirmDeleteAll(false);
        setSelectedData({});
    };

    const handleResetStructure = async () => {
        try {
            await resetDataStructureList(selectedData?.id);
            toast.success('更新しました');
            setConfirmResetAll(false);
        } catch (error) {
            toast.error('システムが発生しました');
            console.error('Error resetting data structure:', error);
        }
    };

    const checkStructInChapter = () => {
        if (typeof window !== 'undefined') {
            return window.location.href.includes(`${window.location.origin}/content`);
        }
        return false;
    };

    const handleOpenEnecolorDialog = () => {
        setOpenEnecolorDialog(true);
        setSelectedEnecolor(null);
        setEnecolors(InitEnecolor);
    };

    return (
        <>
            <NextSeo title="データ構造" />
            <div className="flex w-full">
                <div className={`relative space-y-8 w-full ${!checkStructInChapter() && 'tablet:mr-[70px]'}`}>
                    <div
                        className={classNames(`flex justify-between gap-6 mx-8 items-center `, {
                            'mt-8': !inChapter,
                        })}
                    >
                        <Button variant="contained" onClick={() => showModal(true)} endIcon={<AddIcon />}>
                            ストレージ追加
                        </Button>
                        <span className="text-sm">{listDataStructure?.length || 0} 件</span>
                    </div>
                    {listDataStructure !== null && maxItems && (
                        <div className={`w-fit mx-8`}>
                            {listDataStructure?.length > 0 ? (
                                !inChapter ? (
                                    <ListManager
                                        items={listDataStructure}
                                        direction="horizontal"
                                        maxItems={maxItems}
                                        render={(dataStructure) => {
                                            if (dataStructure?.isDeleted) return null;
                                            return (
                                                <StructureItem
                                                    inChapter={inChapter}
                                                    draftSelectedStructures={draftSelectedStructures}
                                                    setDraftSelectedStructures={setDraftSelectedStructures}
                                                    onCopy={onCopy}
                                                    onDelete={onDelete}
                                                    onReset={onReset}
                                                    dataStructure={dataStructure}
                                                    idValidate={idValidate}
                                                    structureInChapter={listDataStructure}
                                                    setListDataStructure={setListDataStructure}
                                                    // onBlur={handleBlur}
                                                    setIdValidate={setIdValidate}
                                                    {...props}
                                                />
                                            );
                                        }}
                                        onDragEnd={onDragEnd}
                                    />
                                ) : (
                                    <div className="flex flex-wrap">
                                        {listDataStructureByFolderIdSnapShot?.map((dataStructure) => (
                                            <StructureItem
                                                inChapter={inChapter}
                                                draftSelectedStructures={draftSelectedStructures}
                                                setDraftSelectedStructures={setDraftSelectedStructures}
                                                key={dataStructure.id}
                                                onCopy={onCopy}
                                                onDelete={onDelete}
                                                onReset={onReset}
                                                dataStructure={dataStructure}
                                                idValidate={idValidate}
                                                structureInChapter={listStructureSnapshot}
                                                setListDataStructure={setListStructureSnapshot}
                                                // onBlur={handleBlur}
                                                setIdValidate={setIdValidate}
                                                {...props}
                                            />
                                        ))}
                                    </div>
                                )
                            ) : isLoading ? (
                                <LinearProgress />
                            ) : (
                                <div className="absolute flex items-center justify-center h-12 font-semibold text-black bg-white rounded-md right-8 left-8">
                                    データ構造がございません。
                                </div>
                            )}
                        </div>
                    )}
                    {(isLoading || listDataStructure === null) && <LinearProgress />}
                </div>
                <div
                    className={`hidden tablet:flex ${!checkStructInChapter() && 'fixed right-0 top-0 pt-[64px] h-full'}`}
                >
                    <SideBarRight
                        folders={structFolders}
                        setFolders={setStructFolders}
                        selectedFolder={selectedStructFolder}
                        setSelectedFolder={setSelectedStructFolder}
                        folderType={'struct'}
                    />
                </div>
                {confirmResetAll && (
                    <DeleteConfirmModal
                        title="ダータをリセットしますか。？"
                        open={Boolean(confirmResetAll)}
                        onClose={() => setConfirmResetAll(false)}
                        onSubmit={handleResetStructure}
                    />
                )}
                {confirmDeleteAll && (
                    <DeleteConfirmModal
                        title="このデータを削除しますか？"
                        open={Boolean(confirmDeleteAll)}
                        onClose={() => setConfirmDeleteAll(false)}
                        onSubmit={handleDeleteStructure}
                    />
                )}
                <ModalEnecolors
                    openEnecolorDialog={openEnecolorDialog}
                    setOpenEnecolorDialog={setOpenEnecolorDialog}
                    selectedEnecolor={selectedEnecolor}
                    setSelectedEnecolor={setSelectedEnecolor}
                    enecolor={enecolors}
                    setEnecolor={setEnecolors}
                    getListDataStructure={getListDataStructure}
                />
                <EditorStructureModal open={isModalOpen} setOpen={showModal} onSubmit={handleAddStructure} />
            </div>
        </>
    );
}

export default Structures;
