import React, { useMemo, useRef, useState } from 'react';
import { BaseModal } from '@src/components/base';
import { Button, TextField } from '@mui/material';
import InputAdornment from '@mui/material/InputAdornment';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import copy from 'copy-to-clipboard';
import { toast } from 'react-toastify';
import QRCodeRenderer from '@src/components/Deeplink';
import { Chapter } from '@src/types/types';
import Link from 'next/link';
import { PLAN_TYPES } from '@src/constants/plan';
import { useAppSelector } from '@src/redux/store';
import { STATUS } from '@src/configs/constants';
import ChapterVisibility from '../Chapter/Partials/ChapterVisibility';
import { Select } from 'antd';
import { AI_FEE } from '@src/constants/chapter';
import classNames from 'classnames';

type DeepLinkProps = {
    chapterLink?: string;
    chapterId?: string;
    link?: string;
    showQRCode: boolean;
    setShowQRCode: React.Dispatch<React.SetStateAction<boolean>>;
    inContent?: boolean;
    chapter?: Chapter;
    setChapter?: React.Dispatch<React.SetStateAction<Chapter>>;
};

function DeepLink({
    chapterLink,
    link = '',
    showQRCode,
    setShowQRCode,
    inContent = false,
    chapter,
    setChapter,
    chapterId,
}: DeepLinkProps) {
    const imageRef = useRef(null);

    const studio = useAppSelector((state) => state.studioReducer.studio);
    const [linkQR, setLinkQR] = useState('');

    const isEnterprise = useMemo(() => {
        return [PLAN_TYPES.ENTERPRISE].includes(studio?.plan);
    }, [studio]);

    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan);
    }, [studio]);

    const onChangePublicDeepLink = () => {
        let _viewOptions = [...chapter.viewOptions];
        if (_viewOptions.includes(STATUS.unlisted)) _viewOptions = _viewOptions.filter((v) => v !== STATUS.unlisted);
        else _viewOptions.push(STATUS.unlisted);
        setChapter({ viewOptions: _viewOptions });
    };

    const handleQRCode = async () => {
        const img = imageRef.current;
        let canvas = document.createElement('canvas');
        canvas.width = img.clientWidth;
        canvas.height = img.clientHeight;
        let context = canvas.getContext('2d');
        context.drawImage(img, 0, 0);
        const dataURL = canvas.toDataURL();
        const blob = await (await fetch(dataURL)).blob();
        await navigator.clipboard.write([
            new ClipboardItem({
                'image/png': blob,
            }),
        ]);
        toast.success('QRコードをコピーしました。', { autoClose: 3000 });
    };

    const onChangeStatus = (value: string) => {
        setChapter({ viewOptions: [value] });
    };

    const status = useMemo(() => {
        if (chapter?.viewOptions?.includes(STATUS.public)) return STATUS.public;
        if (chapter?.viewOptions?.includes(STATUS.private)) return STATUS.private;
        if (chapter?.viewOptions?.includes(STATUS.unlisted)) return STATUS.unlisted;
        return STATUS.private;
    }, [chapter]);

    const aiFeeValue = useMemo(() => {
        if (chapter?.aiFee == AI_FEE.CREATOR) return AI_FEE.CREATOR;
        return AI_FEE.USER;
    }, [chapter]);

    const handleChangeAIFee = (value: string) => {
        setChapter({ aiFee: value });
    };
    return (
        studio && (
            <>
                {!isEnterprise && (
                    <div className="bg-white p-2 rounded flex flex-col gap-2">
                        {!inContent && (
                            <>
                                <div className="">
                                    <div className="text-sm my-2 text-black">ステータス</div>
                                    <ChapterVisibility value={status} onChange={onChangeStatus} />
                                </div>

                                <div className="pb-[4px]">
                                    <div className="text-sm my-2 text-black">AI料金</div>
                                    <Select
                                        className="w-full"
                                        size="large"
                                        value={aiFeeValue}
                                        onChange={handleChangeAIFee}
                                        options={[
                                            { value: AI_FEE.CREATOR, label: 'クリエイター払い' },
                                            { value: AI_FEE.USER, label: 'ユーザー払い' },
                                        ]}
                                    />
                                </div>
                            </>
                        )}
                        <>
                            <Link
                                href={link}
                                target="_blank"
                                className="inline-block overflow-hidden text-ellipsis whitespace-nowrap max-w-xs hover:underline -mb-3"
                                title={link}
                            >
                                Deep Link
                            </Link>
                            <div className={'flex items-end w-full gap-2'}>
                                <TextField
                                    variant="outlined"
                                    contentEditable={false}
                                    size="small"
                                    value={link}
                                    className={`bg-white flex-grow ${inContent ? '' : 'pb-[6px]'} `}
                                    placeholder={'Deep link URL'}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment
                                                position="start"
                                                className={'cursor-copy'}
                                                onClick={() => {
                                                    copy(link);
                                                    toast.success('URLをコピーしました。', { autoClose: 3000 });
                                                }}
                                            >
                                                <FileCopyIcon className={'hover:text-sky-500'} />
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                                <div
                                    className="flex items-center cursor-pointer hover:bg-blue-300 p-0.5 rounded-sm"
                                    onClick={() => {
                                        setLinkQR(link);
                                        setShowQRCode(true);
                                    }}
                                >
                                    <QRCodeRenderer usedRef={imageRef} id={'QRCode'} value={link} size={60} />
                                </div>
                            </div>
                        </>

                        {chapterId !== 'createChapter' && chapterId && (
                            <>
                                <Link
                                    href={chapterLink}
                                    target="_blank"
                                    className={classNames(
                                        'inline-block overflow-hidden text-ellipsis whitespace-nowrap max-w-xs hover:underline -mb-3',
                                        {
                                            disable: isLooked,
                                        }
                                    )}
                                    title={chapterLink}
                                >
                                    Xroid内URL
                                </Link>
                                <div
                                    className={classNames('flex items-end w-full gap-2', {
                                        disable: isLooked,
                                    })}
                                >
                                    <TextField
                                        variant="outlined"
                                        contentEditable={false}
                                        size="small"
                                        value={chapterLink}
                                        className={`bg-white flex-grow ${inContent ? '' : 'pb-[6px]'} `}
                                        placeholder={'Deep link URL'}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment
                                                    position="start"
                                                    className={'cursor-copy'}
                                                    onClick={() => {
                                                        copy(chapterLink);
                                                        toast.success('URLをコピーしました。', { autoClose: 3000 });
                                                    }}
                                                >
                                                    <FileCopyIcon className={'hover:text-sky-500'} />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                    <div
                                        className="flex items-center cursor-pointer hover:bg-blue-300 p-0.5 rounded-sm"
                                        onClick={() => {
                                            setLinkQR(chapterLink);
                                            setShowQRCode(true);
                                        }}
                                    >
                                        <QRCodeRenderer
                                            usedRef={imageRef}
                                            id={'QRCode'}
                                            value={chapterLink}
                                            size={60}
                                        />
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}
                <BaseModal
                    isOpen={showQRCode}
                    handleClose={() => {
                        setShowQRCode(false);
                    }}
                >
                    <QRCodeRenderer usedRef={imageRef} id={'QRCode'} value={linkQR} size={300} />
                    <Button className={'mt-0'} variant="contained" onClick={handleQRCode}>
                        QRコードをコピー
                    </Button>
                </BaseModal>
            </>
        )
    );
}

export default DeepLink;
