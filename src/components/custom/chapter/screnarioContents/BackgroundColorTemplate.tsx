import React, { useEffect, useState } from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import { BlockBackground } from '@src/types/block';
import ColorPicker from '@src/components/custom/chapter/ColorPicker';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Image from 'next/image';
import DialogCustom from '@src/components/DialogCustom';
import { handleUploadFile } from '@src/common/uploadImage/handleUploadFile';
import { useSetAtom } from 'jotai';
import { readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { cloneDeep } from 'lodash';

type Props = {
    onDelete: () => void;
    type: string;
    onCopy: () => void;
    isShowAddButton?: boolean;
    handleGetIndex?: () => void;
    handleMultiCopy?: (type: string) => void;
    block: BlockBackground;
    index: number;
};

function BackgroundColorTemplate({ onCopy, onDelete, isShowAddButton, handleGetIndex, handleMultiCopy, block }: Props) {
    const [bgColor, setBgColor] = React.useState<string>(block?.data?.bgColor || '#ffffff');
    const [changeImage, setChangeImage] = useState(false);
    const [loading, setLoading] = useState(false);
    const updateBlocks = useSetAtom(readWriteBlocksAtom);

    const handleUploadImage = async (e) => {
        if (e.target?.files?.length === 0) return;
        setLoading(true);
        const url = await handleUploadFile(e.target?.files?.[0], 'backgroundBlock');
        const _block = cloneDeep(block);
        _block.data.bgImg = url;
        updateBlocks(_block);
        setLoading(false);
        setChangeImage(false);
    };
    useEffect(() => {
        const _block = cloneDeep(block);
        _block.data.bgColor = bgColor;
        updateBlocks(_block);
    }, [bgColor]);
    return (
        <CardCustom
            isCopy={false}
            isShowAddButton={isShowAddButton}
            handleGetIndex={handleGetIndex}
            handleMultiCopy={handleMultiCopy}
            onCopy={onCopy}
            onDelete={onDelete}
            title={'Background'}
            color={'#917a44'}
            className={
                'border-2 border-solid border-[#917a44] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px] w-full pb-8 h-full'
            }
            block={block}
        >
            <div className={`w-6 h-6 bg-[#917a44] absolute right-0 top-0`}></div>
            <div className={`flex gap-5 items-end justify-start pt-5`}>
                {block?.data?.bgImg ? (
                    <label
                        className="cursor-pointer"
                        onClick={() => {
                            setChangeImage(true);
                        }}
                    >
                        <img
                            width="40"
                            height="40"
                            className={`rounded-lg`}
                            src={`${block?.data?.bgImg}`}
                            alt="Upload"
                        />
                    </label>
                ) : (
                    <label
                        className="cursor-pointer bg-blue-100 p-2 rounded-lg"
                        onClick={() => {
                            setChangeImage(true);
                        }}
                    >
                        <img width="25" height="25" src={`/icons/UploadImg.svg`} alt="Upload" />
                    </label>
                )}
                <DialogCustom
                    open={changeImage}
                    setOpen={setChangeImage}
                    onClick={() => {
                        setChangeImage(false);
                    }}
                    title="背景画像変更"
                >
                    <Button color="primary" aria-label="upload picture" component="label">
                        {loading ? (
                            <CircularProgress />
                        ) : (
                            <Image
                                src={`${block?.data?.bgImg ? block?.data?.bgImg : '/icons/UploadImg.svg'}`}
                                alt="upload background image"
                                className="object-contain"
                                width={300}
                                height={150}
                            />
                        )}
                        <input
                            id={`upload-image`}
                            hidden
                            accept="image/*"
                            type="file"
                            onChange={(event) => handleUploadImage(event)}
                        />
                    </Button>
                </DialogCustom>
                <ColorPicker
                    color={block?.data?.bgColor}
                    setColor={setBgColor}
                    className={`absolute top-0 left-[80%] z-[99]`}
                />
                <div
                    style={{ borderWidth: '1px', borderColor: 'gray', borderStyle: 'solid' }}
                    className={`w-1/2 flex items-center justify-between rounded-lg p-1`}
                >
                    <input
                        value={block?.data?.bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className={`border-0 m-2 focus:outline-none focus:ring-0 w-2/3`}
                    />
                    <div
                        style={{
                            backgroundColor: block?.data?.bgColor,
                            borderWidth: '1px',
                            borderColor: 'gray',
                            borderStyle: 'solid',
                            width: '30px',
                            height: '30px',
                        }}
                        className={`rounded-xl `}
                    ></div>
                </div>
            </div>
        </CardCustom>
    );
}

export default BackgroundColorTemplate;
