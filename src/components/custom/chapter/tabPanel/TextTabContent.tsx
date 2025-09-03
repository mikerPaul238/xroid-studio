import React, { useMemo, useState } from 'react';
import Button from '@mui/material/Button';
import { Columns } from '@src/components/custom/chapter/TableCustom';
import { useGetTextSetting } from '@src/hooks/useGetTextSetting';
import { Block, SaveSetting } from '@src/types/block';
import { CharacterBlock, TextList } from '@src/types/types';
import { TEXT_V2 } from '@src/configs/constants';
import { useSpreadsheetModal } from './SpreadsheetModal';
import { newBlockData } from '@src/common/newBlockData';
import SheetApi from '@src/common/commonApis/sheetApi';
import classNames from 'classnames';
import { PLAN_TYPES } from '@src/constants/plan';
import { useAppSelector } from '@src/redux/store';
import LookIcon from '@src/components/Icons/LookIcon';

type props = {
    onAddBlock: (arg1, arg2?, arg3?) => void;
    handleAddAction: (row: TextList) => void;
    columns: Array<Columns>;
    rows: Array<TextList>;
    handleAddText?: any;
    isShowModal: boolean;
    setBlocks: (blocks: Block[]) => void;
    actionCharacter: CharacterBlock[];
    blocks: Block[];
};

function TextTabContent({
    onAddBlock,
    handleAddAction,
    columns,
    rows,
    handleAddText,
    isShowModal,
    actionCharacter,
    setBlocks,
    blocks,
}: props) {
    const [selectedTextSetting, setSelectedTextSetting] = useState<SaveSetting>(null);

    const spreadsheetModal = useSpreadsheetModal();
    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE].includes(studio?.plan);
    }, [studio]);

    const handleSelectSheet = async (sheetId: string, range: string) => {
        const data = (await SheetApi.getData(sheetId, range)) as string[];
        const textList = data
            ?.filter((text) => text.startsWith('[text]'))
            ?.map((text) => text.split('[text]').join(''));
        const newBlockList = textList.map((text) =>
            newBlockData(TEXT_V2, actionCharacter, undefined, undefined, undefined, undefined, text)
        );
        setBlocks([...blocks, ...newBlockList]);
    };

    const handleOpenSheetModal = () => {
        spreadsheetModal.open(handleSelectSheet);
    };

    return (
        <div>
            <div className={isShowModal ? 'max-w-[300px] m-auto' : 'pb-5 flex flex-wrap items-end gap-2 -mt-5'}>
                <div className={'flex flex-col gap-2'}>
                    <Button
                        variant="outlined"
                        size="large"
                        onClick={() => {
                            onAddBlock(TEXT_V2, '', selectedTextSetting);
                            setSelectedTextSetting(null);
                        }}
                    >
                        テキスト
                    </Button>
                    <Button
                        className={classNames('px-3', {
                            disable: [PLAN_TYPES.FREE].includes(studio?.plan),
                        })}
                        endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                        variant="outlined"
                        size="large"
                        onClick={() => !isLooked && handleOpenSheetModal()}
                    >
                        インポートスプレッドシート
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default TextTabContent;
