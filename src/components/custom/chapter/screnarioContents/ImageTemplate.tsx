import React, { useEffect, useState } from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import { readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { BlockImage } from '@src/types/block';
import { useSetAtom } from 'jotai';
import { CssTextField } from '@src/components/custom/CssTextField';
import { cloneDeep } from 'lodash';
import { IconButton, InputAdornment } from '@mui/material';
import { convertInputNumber } from '@src/common/convertNumber';
import { regexDecimal } from '@src/configs/constants';
import EditIcon from '@mui/icons-material/Edit';
import BlockImageUpdate from '@src/components/Chapter/Modals/UpdateBlockImage';
import classNames from 'classnames';

type ImageProps = {
    onDelete: () => void;
    onCopy: () => void;
    isShowAddButton?: boolean;
    handleGetIndex?: () => void;
    handleMultiCopy?: (type: string) => void;
    block: BlockImage;
};

function ImageTemplate({ onCopy, onDelete, isShowAddButton, handleGetIndex, handleMultiCopy, block }: ImageProps) {
    const updateBlocks = useSetAtom(readWriteBlocksAtom);
    const [delay, setDelay] = useState<string>('0');
    const [isUpdate, setIsUpdate] = useState<any>(false);
    const [width, setWidth] = useState(window.innerWidth);

    const handleResize = () => {
        setWidth(window.innerWidth);
    };

    useEffect(() => {
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    useEffect(() => {
        setDelay(convertInputNumber(block.data.delay));
    }, [block?.data?.delay]);

    const handleChangeDelay = (e) => {
        if (!regexDecimal.test(e.target.value)) return;
        if (!e.target.value) return setDelay('0');
        setDelay(e.target.value);
        const _block = cloneDeep(block);
        _block.data.delay = Number(e.target.value);
        updateBlocks(_block);
    };

    const selectImageBlock = (field: string, src = '') => {
        block.data.url = src;
        updateBlocks(block);
        setIsUpdate(false);
    };

    return (
        <CardCustom
            isCopy={true}
            handleGetIndex={handleGetIndex}
            onCopy={onCopy}
            block={block}
            onDelete={onDelete}
            title={'Image'}
            color={'#3AD1FF'}
            isShowAddButton={isShowAddButton}
            handleMultiCopy={handleMultiCopy}
            className={
                'border-2 border-solid border-[#3AD1FF] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px] w-full'
            }
        >
            <div className={`w-6 h-6 bg-[#3bd1ff] absolute right-0 top-0`}></div>
            <div className={classNames('cursor-pointer relative', { 'pb-[16px]': width > 1631 })}>
                <div
                    className={
                        'absolute top-[20px] bg-[green] right-[-8px] transition-300 group-hover:opacity-100 z-10'
                    }
                >
                    <IconButton className={'w-6 h-6 cursor-pointer p-2 text-white'} onClick={() => setIsUpdate(true)}>
                        <EditIcon className="px-[3px]" fontSize="medium" />
                    </IconButton>
                </div>

                <img
                    src={block?.data?.url}
                    alt={'image'}
                    className={classNames('w-36 h-36 object-contain', { 'mt-3': width < 1631 })}
                />
            </div>
            <div className={'-mt-[14%] mb-5  ml-[73%]'}>
                <div className={'flex items-center gap-2'}>
                    <CssTextField
                        label={'表示時間'}
                        InputProps={{
                            inputProps: {
                                inputMode: 'numeric',
                                pattern: '[0-9]*[.,]?[0-9]*',
                            },
                            endAdornment: <InputAdornment position="end">秒</InputAdornment>,
                        }}
                        size={'small'}
                        value={delay ?? '0'}
                        onChange={handleChangeDelay}
                    />
                </div>
            </div>
            <div className={`w-6 h-6 bg-[#3bd1ff] absolute right-0 bottom-0`}></div>
            <BlockImageUpdate setIsUpdate={setIsUpdate} isUpdate={isUpdate} selectImageBlock={selectImageBlock} />
        </CardCustom>
    );
}

export default ImageTemplate;
