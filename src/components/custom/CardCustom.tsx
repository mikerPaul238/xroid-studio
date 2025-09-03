import * as React from 'react';
import { ReactNode, useMemo } from 'react';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import { isFunction } from 'lodash';
import ClearIcon from '@mui/icons-material/Clear';
import Checkbox from '@mui/material/Checkbox';
import { useAtomValue } from 'jotai';
import { InputAdornment } from '@mui/material';
import { Block } from '@src/types/block';
import classNames from 'classnames';
import { isFocusNewBlocks } from '@src/store/atom/isFocusNewBlocks';
import { selectedBlocksAddAtIndexAtom } from '@src/store/atom/selectedBlocksAddAtIndex.atom';
import { CssTextField } from '@src/components/custom/CssTextField';
import useIndexBlock from '@src/hooks/useIndexBlock';
import DeleteConfirmModal from '../Common/Modals/DeleteConfirmModal';

type props = {
    onDelete?: () => void;
    children?: ReactNode;
    onCopy?: () => void;
    isCopy?: boolean;
    className?: string;
    title?: string | ReactNode;
    color?: string;
    isClose?: boolean;
    isShowAddButton?: boolean;
    handleGetIndex?: () => void;
    handleMultiCopy?: (type: string) => void;
    block?: Block;
    autoPlay?: boolean;
    onChangePlayVideo?: (event: any) => void;
    isPlay?: boolean;
    isDelay?: boolean;
    isDataStruct?: boolean;
    isPrompt?: boolean;
    isShowLogCheckBox?: boolean;
    handleChangeDelay?: (event: any) => void;
    delayValue?: number | string;
    customTitleUI?: ReactNode;
};

function CardCustom({
    onDelete,
    children,
    onCopy,
    isCopy = false,
    className = '',
    title = '',
    color = '',
    isClose = true,
    autoPlay = false,
    handleGetIndex,
    handleMultiCopy,
    onChangePlayVideo,
    block,
    isPlay = false,
    isDelay = false,
    isDataStruct = false,
    isPrompt = false,
    isShowLogCheckBox = false,
    handleChangeDelay = () => {},
    delayValue = '1',
    customTitleUI,
}: props) {
    const [isDelete, setIsDelete] = React.useState(false);
    const [isHover, setIsHover] = React.useState(false);
    const isFocus = useAtomValue(isFocusNewBlocks);
    const addNewBlocks = useAtomValue(selectedBlocksAddAtIndexAtom);

    const blockIndex = useIndexBlock(block?.id);

    const isCheckBlockNew = useMemo(() => {
        if (addNewBlocks?.length && isFocus) {
            let _addNewBlocks = addNewBlocks.find((item: Block) => item?.id === block?.id);
            return !!_addNewBlocks;
        }
        return false;
    }, [addNewBlocks, isFocus]);

    return (
        <div className="flex">
            <div className="">
                {(title || customTitleUI) && (
                    <div
                        className={`w-[88px] h-full border-r-0 text-right rou mb-1`}
                        style={{ backgroundColor: color }}
                    >
                        <div className={'p-1 flex flex-col gap-1 text-[14px] capitalize text-white'}>
                            <div className="border-r-white border-solid border-0 border-b-[1px]">
                                <div className={'flex items-center justify-center h-full'}>{blockIndex}</div>
                            </div>
                            <div className="flex-1 text-center wrap-anywhere">
                                {title}
                                {customTitleUI}
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <div
                className={classNames(
                    `relative group ${className} ${isFocus && isCheckBlockNew ? 'rounded-md bg-gradient-to-r from-rose-400 via-fuchsia-500 to-indigo-500 p-1 !border-0' : ''}`
                )}
                onMouseEnter={() => {
                    setIsHover(true);
                    if (isFunction(handleGetIndex)) handleGetIndex();
                }}
                onMouseLeave={() => {
                    setIsHover(false);
                }}
            >
                <div className={'bg-white p-2 m-2'}>
                    {isDelete && (
                        <DeleteConfirmModal
                            title="このブロックを削除しますか？"
                            open={isDelete}
                            onClose={() => setIsDelete(false)}
                            onSubmit={onDelete}
                        />
                    )}
                    {autoPlay && (
                        <div className={'absolute top-0 right-10'}>
                            <span className={'text-xs'}>AutoPlay</span>
                            <Checkbox checked={isPlay} onChange={(event) => onChangePlayVideo(event)} />
                        </div>
                    )}
                    {isClose && (
                        <div className={'absolute top-0 right-0 transition-300 group-hover:opacity-100 z-10'}>
                            <IconButton
                                className={'w-6 h-6 cursor-pointer p-1 text-white'}
                                onClick={() => setIsDelete(true)}
                            >
                                <ClearIcon />
                            </IconButton>
                        </div>
                    )}
                    {isCopy && (
                        <div className={'absolute bottom-0 right-0 z-10'}>
                            <IconButton className={'w-6 h-6 cursor-pointer text-white'} onClick={onCopy}>
                                <ContentCopyIcon className={'w-4 h-4'} />
                            </IconButton>
                        </div>
                    )}
                    <div>{children}</div>
                    {isHover && !isDataStruct && block && block.type !== 'chatMode' && (
                        <Button
                            className={'absolute right-1/2 -bottom-[30px] transform translate-x-1/2 -translate-y-1/2'}
                            style={{ zIndex: 10 }}
                            variant={'contained'}
                            size={'small'}
                            onClick={() => handleMultiCopy('bottom')}
                        >
                            <AddIcon />
                        </Button>
                    )}
                    {isDelay && (
                        <div className={'flex flex-wrap items-center gap-2 mt-3 '}>
                            <CssTextField
                                label={'音声無し時の表示時間'}
                                InputProps={{
                                    inputProps: {
                                        inputMode: 'numeric',
                                        pattern: '[0-9]*[.,]?[0-9]*',
                                    },
                                    endAdornment: <InputAdornment position="end">秒</InputAdornment>,
                                }}
                                size={'small'}
                                className={'w-1/3 ml-auto pb-2'}
                                value={delayValue ?? '1'}
                                onChange={handleChangeDelay}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default React.memo(CardCustom);
