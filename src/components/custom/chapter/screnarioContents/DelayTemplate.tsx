import React, { useEffect } from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import { TextField } from '@mui/material';
import { readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { useSetAtom } from 'jotai';
import { cloneDeep } from 'lodash';
import { BlockDelay } from '@src/types/block';
import { convertInputNumber } from '@src/common/convertNumber';

type props = {
    onDelete: () => void;
    onCopy: () => void;
    isShowAddButton?: boolean;
    handleGetIndex?: () => void;
    handleMultiCopy?: (type: string) => void;
    block: BlockDelay;
};

function DelayTemplate({ block, onCopy, onDelete, isShowAddButton, handleMultiCopy, handleGetIndex }: props) {
    const updateBlocks = useSetAtom(readWriteBlocksAtom);
    const [seconds, setSeconds] = React.useState(block?.data?.seconds || 0);
    useEffect(() => {
        const _block = cloneDeep(block);
        _block.data.seconds = seconds;
        updateBlocks(_block);
    }, [seconds]);

    const handleOnChangeCounter = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setSeconds(Number(e.target.value));
    };

    return (
        <div className={'h-full'}>
            <CardCustom
                isCopy={true}
                onCopy={onCopy}
                onDelete={onDelete}
                block={block}
                title={'Delay'}
                color={'#85F1AA'}
                isShowAddButton={isShowAddButton}
                handleGetIndex={handleGetIndex}
                handleMultiCopy={handleMultiCopy}
                className={
                    'border-2 border-solid border-[#85F1AA] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px] h-full'
                }
            >
                <div className={`w-6 h-6 bg-[#85F1AA] absolute right-0 top-0`}></div>
                <TextField
                    id="outlined-basic"
                    defaultValue={block?.data?.seconds || 0}
                    label="秒を入力してください"
                    onChange={handleOnChangeCounter}
                    variant="outlined"
                    size={'small'}
                    value={convertInputNumber(seconds)}
                    type="number"
                    InputProps={{ inputProps: { min: 0 } }}
                    className={'w-1/2 my-4'}
                />
                <div className={`w-6 h-6 bg-[#85F1AA] absolute right-0 bottom-0`}></div>
            </CardCustom>
        </div>
    );
}

export default DelayTemplate;
