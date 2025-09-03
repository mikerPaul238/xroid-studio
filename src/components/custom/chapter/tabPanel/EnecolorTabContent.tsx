import React, { useMemo, useRef, useState } from 'react';
import Button from '@mui/material/Button';
import ModalSelectDataStruct from '@src/components/custom/chapter/contents/component/ModalSelectDataStruct';
import { DataStructureItem } from '@src/types/types';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useStructureDataAtom } from '@src/store/atom/structureData.atom';
import { structuresInChapterAtom } from '@src/store/atom/structuresInChapter.atom';
import { openDialogStructAtom } from '@src/store/atom/openDialogStruct.atom';
import { cloneDeep } from 'lodash';
import { getListVarIndex } from '@src/common/getListVarIndex';
import { handleUpdateBlockFields } from '@src/common/handleUpdateBlockFields';
import {
    BlockEneColorRankImg,
    BlockEnecolorRankText,
    BlockInputEnecolorImage,
    BlockInputEnecolorText,
    Enecolor,
    SaveSetting,
} from '@src/types/block';
import {
    ENECOLOR_RANK_IMG_V2,
    ENECOLOR_RANK_TEXT_V2,
    INPUT_ENECOLOR_IMAGE,
    INPUT_ENECOLOR_TEXT,
} from '@src/configs/constants';
import { newBlockData } from '@src/common/newBlockData';
import { allUserEnecolorsAtom } from '@src/store/atom/allUserEnecolors.atom';
import { typeOfNewEnecolorBlockAtom } from '@src/store/atom/typeOfNewEnecolorBlock.atom';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';
import classNames from 'classnames';
import LookIcon from '@src/components/Icons/LookIcon';

type Props = {
    selectedEneColorRankTextSetting: any;
    eneColorRankTextSettings: any;
    setSelectedEneColorRankTextSetting: any;
    onAddBlock: (
        type: string,
        url?: string,
        selectedTextSetting?: SaveSetting,
        blockInputEnecolor?: BlockInputEnecolorText | BlockInputEnecolorImage,
        blockEnecolor?: BlockEneColorRankImg | BlockInputEnecolorText
    ) => void;
    selectedEneColorRankImgSetting: any;
    eneColorRankImgSettings: any;
    setSelectedEneColorRankImgSetting: any;
    isShowModal: boolean;
    openTopLeftMenu: boolean;
};

function EnecolorTabContent({
    selectedEneColorRankTextSetting,
    eneColorRankTextSettings,
    setSelectedEneColorRankTextSetting,
    selectedEneColorRankImgSetting,
    eneColorRankImgSettings,
    setSelectedEneColorRankImgSetting,
    onAddBlock,
    isShowModal = false,
    openTopLeftMenu = false,
}: Props) {
    const [openEnecolorDialog, setOpenEnecolorDialog] = useState<boolean>(false);
    const [type, setType] = useState<string>('');

    const [listDataStructure] = useStructureDataAtom();
    const previewInputRef = useRef(null);
    const [structuresInChapter, setStructInChapter] = useAtom(structuresInChapterAtom);
    const [draftText, setDraftText] = useState<string>('');
    const [draftChapterStructureItems, setDraftChapterStructureItems] = useState<DataStructureItem[]>([]);
    const setOpenDialogStruct = useSetAtom(openDialogStructAtom);
    const allUserEnecolors = useAtomValue(allUserEnecolorsAtom);

    const initBlockInputEnecolorText = newBlockData(INPUT_ENECOLOR_TEXT, []) as BlockInputEnecolorText;
    const initBlockEnecolorText = newBlockData(ENECOLOR_RANK_TEXT_V2, []) as BlockEnecolorRankText;
    const initBlockInputEnecolorImage = newBlockData(INPUT_ENECOLOR_IMAGE, []) as BlockInputEnecolorImage;
    const initBlockEnecolorImage = newBlockData(ENECOLOR_RANK_IMG_V2, []) as BlockEneColorRankImg;
    const [blockInputEnecolorText, setBlockInputEnecolorText] =
        useState<BlockInputEnecolorText>(initBlockInputEnecolorText);
    const [blockEnecolorText, setBlockEnecolorText] = useState<BlockEnecolorRankText>(initBlockEnecolorText);
    const [blockInputEnecolorImage, setBlockInputEnecolorImage] =
        useState<BlockInputEnecolorImage>(initBlockInputEnecolorImage);
    const [blockEnecolorImage, setBlockEnecolorImage] = useState<BlockEneColorRankImg>(initBlockEnecolorImage);
    const [draftSelectedEnecolors, setDraftSelectedEnecolors] = useState<Enecolor[]>([]);
    const [, setNewEnecolorBlockType] = useAtom(typeOfNewEnecolorBlockAtom);

    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan);
    }, [studio]);

    const onclickButtonEnecolor = (type: string) => {
        setType(type);
        setDraftText('');
        if (type === ENECOLOR_RANK_TEXT_V2) {
            setNewEnecolorBlockType(ENECOLOR_RANK_TEXT_V2);
            setBlockEnecolorText(blockEnecolorText);
        } else if (type === ENECOLOR_RANK_IMG_V2) {
            setNewEnecolorBlockType(ENECOLOR_RANK_IMG_V2);
            setBlockEnecolorImage(blockEnecolorImage);
        } else if (type === INPUT_ENECOLOR_TEXT) {
            setNewEnecolorBlockType(INPUT_ENECOLOR_TEXT);
            setBlockInputEnecolorText(initBlockInputEnecolorText);
        } else if (type === INPUT_ENECOLOR_IMAGE) {
            setNewEnecolorBlockType(INPUT_ENECOLOR_IMAGE);
            setBlockInputEnecolorImage(initBlockInputEnecolorImage);
        }
        setDraftSelectedEnecolors([]);
        setOpenEnecolorDialog(true);
    };

    const onSubmit = () => {
        setNewEnecolorBlockType('');
        setOpenEnecolorDialog(false);
        if (type === INPUT_ENECOLOR_TEXT) {
            const _blockInputEnecolorText = cloneDeep(blockInputEnecolorText);
            handleSubmitStructItems(_blockInputEnecolorText);
            onAddBlock(type, '', null, _blockInputEnecolorText);
        }
        if (type === INPUT_ENECOLOR_IMAGE) {
            const _blockInputEnecolorImage = cloneDeep(blockInputEnecolorImage);
            _blockInputEnecolorImage.data.enecolorId = draftSelectedEnecolors?.[0]?.id;
            // handleSubmitStructItems(_blockInputEnecolorText)
            onAddBlock(type, '', null, _blockInputEnecolorImage);
            // setDraftSelectedEnecolors([])
        }
        if (type === ENECOLOR_RANK_IMG_V2) {
            const _blockEnecolorImage = cloneDeep(blockEnecolorImage);
            _blockEnecolorImage.data.enecolorId = draftSelectedEnecolors?.[0]?.id;
            onAddBlock(type, '', null, null, _blockEnecolorImage);
            // setDraftSelectedEnecolors([])
        }
        if (type === ENECOLOR_RANK_TEXT_V2) {
            const _blockEnecolorText = cloneDeep(blockEnecolorText);
            handleSubmitStructItems(_blockEnecolorText);
            onAddBlock(type, '', null, null, _blockEnecolorText);
            // setDraftSelectedEnecolors([])
        }
    };

    const handleClose = () => {
        setNewEnecolorBlockType('');
        setOpenEnecolorDialog(false);
        // setDraftSelectedEnecolors([])
    };

    const handleSubmitStructItems = (
        _block: BlockInputEnecolorText | BlockEnecolorRankText | BlockInputEnecolorImage
    ) => {
        const listVarIndex = getListVarIndex(draftText);
        const listVar = listVarIndex.map((x) => x.value);
        let field = 'japanese';
        if (type === ENECOLOR_RANK_IMG_V2) {
            field = '';
        }
        const updateBlocks = () => {
            if (type === ENECOLOR_RANK_TEXT_V2) {
                return setBlockEnecolorText;
            }
            if (type === ENECOLOR_RANK_IMG_V2) {
                return setBlockEnecolorImage;
            }
            if (type === INPUT_ENECOLOR_TEXT) {
                return setBlockInputEnecolorText;
            }
            return;
        };

        handleUpdateBlockFields({
            field,
            text: draftText,
            enecolors: allUserEnecolors,
            listDataStructure,
            selectedStructureItems: draftChapterStructureItems,
            updateBlocks: updateBlocks,
            block: _block,
            listVar,
        });
    };

    return (
        <div className="flex flex-col gap-2">
            <Button
                variant="outlined"
                size="large"
                endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                className={classNames('', {
                    disable: isLooked,
                })}
                onClick={() => !isLooked && onclickButtonEnecolor(ENECOLOR_RANK_TEXT_V2)}
            >
                エネカラー文章
            </Button>
            <Button
                variant="outlined"
                size="large"
                endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                className={classNames('', {
                    disable: isLooked,
                })}
                onClick={() => !isLooked && onclickButtonEnecolor(ENECOLOR_RANK_IMG_V2)}
            >
                エネカラー画像
            </Button>
            <Button
                variant="outlined"
                size="large"
                endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                className={classNames('', {
                    disable: isLooked,
                })}
                onClick={() => !isLooked && onAddBlock('graph_4')}
            >
                ４色グラフ
            </Button>
            <Button
                variant="outlined"
                size="large"
                endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                className={classNames('', {
                    disable: isLooked,
                })}
                onClick={() => !isLooked && onAddBlock('graph')}
            >
                16分割グラフ
            </Button>

            {openEnecolorDialog && (
                <ModalSelectDataStruct
                    openDialogStructDetail={openEnecolorDialog}
                    setOpenDialogStructDetail={setOpenEnecolorDialog}
                    handleSubmitStructItems={onSubmit}
                    handleClose={handleClose}
                    draftText={draftText}
                    setDraftText={setDraftText}
                    draftChapterStructureItems={draftChapterStructureItems}
                    setDraftChapterStructureItems={setDraftChapterStructureItems}
                    structuresInChapter={structuresInChapter}
                    setStructInChapter={setStructInChapter}
                    setOpenDialogStruct={setOpenDialogStruct}
                    previewInputRef={previewInputRef}
                    type={type}
                    setDraftSelectedEnecolors={setDraftSelectedEnecolors}
                    draftSelectedEnecolors={draftSelectedEnecolors}
                />
            )}
        </div>
    );
}

export default EnecolorTabContent;
