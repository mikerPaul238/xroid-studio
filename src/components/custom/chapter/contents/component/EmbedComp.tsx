import React, { useEffect, useMemo, useState } from 'react';
import { Button, InputAdornment, TextField } from '@mui/material';
import { CssTextField } from '@src/components/custom/CssTextField';
import CustomizedRadios from '@src/components/custom/RadioGroup';
import { Chapter } from '@src/types/types';
import copy from 'copy-to-clipboard';
import { Content } from '@src/types/content';
import { toast } from 'react-toastify';
import { isProd } from '@src/configs/constants';
import { updateContent } from '@src/common/commonApis/contentsApi';
import { ROIDEMIA_URL } from '@src/constants';
import { useAtom, useAtomValue } from 'jotai';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { PLAN_TYPES } from '@src/constants/plan';
import { useAppSelector } from '@src/redux/store';
import classNames from 'classnames';
import Image from 'next/image';
import { iconImg } from '@src/components/assets/image/icon';
import LookIcon from '@src/components/Icons/LookIcon';
import { useRouter } from 'next/router';
import { saveButtonPropsAtom } from '@src/components/Layout/Header/SaveButton';
import Link from 'next/link';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import TokenApi from '@src/common/commonApis/tokenApi';
import openNewTab from '@src/utils/other/openNewTab';

const GroupButton = [
    {
        value: 'res',
        label: 'レスポンシブ',
    },
    {
        value: 'nonRes',
        label: '固定サイズ',
    },
];

type Props = {
    chapterGenId?: string;
    contentId: string;
    data?: Chapter | Content;
    setData?: React.Dispatch<React.SetStateAction<Chapter>> | React.Dispatch<React.SetStateAction<Content>>;
    isChapter?: boolean;
    content?: Content;
    onSave?: (type: string) => void;
    onPreviewOnContent?: (type: string) => void;
    embedLink?: string;
};

function EmbedComp({
    contentId,
    data,
    setData,
    chapterGenId,
    isChapter = false,
    content,
    onSave,
    onPreviewOnContent,
    embedLink,
}: Props) {
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const [value, setValue] = useState<string>('res');
    const [height, setHeight] = useState<string>('100%');
    const [width, setWidth] = useState<string>('100%');
    const [embedUrl, setEmbedUrl] = useState<string>('');
    const router = useRouter();

    const { onSave: onSaveContent } = useAtomValue(saveButtonPropsAtom);

    const { createChapter } = router.query;

    const chapterId = useMemo(() => {
        if ((data?.id === 'createChapter' || !data?.id) && isChapter) return chapterGenId;
        return data?.id;
    }, [chapterGenId, data?.id, isChapter]);

    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan);
    }, [studio]);

    const src = useMemo(() => {
        let user_id = studio?.studioId ? studio?.studioId : userInfo?.id;
        if (![PLAN_TYPES.ENTERPRISE].includes(studio?.plan))
            return ROIDEMIA_URL + `/u/${user_id}/embed?content_id=${contentId}&chapter_id=${chapterId}`;
        if (isChapter) {
            return ROIDEMIA_URL + `/e/kuden/embed?content_id=${contentId}&chapter_id=${chapterId}`;
        } else {
            return ROIDEMIA_URL + `/e/kuden/embed?content_id=${contentId}&chapter_id=${chapterId}`;
        }
    }, [contentId, chapterId, isProd(), isChapter, studio, userInfo]);

    useEffect(() => {
        if (value === 'res') {
            setHeight('100%');
        } else {
            setHeight(data?.embedData?.embedHeight || '100%');
        }
    }, [data?.embedData?.embedHeight, value]);

    useEffect(() => {
        if (value === 'res') {
            setWidth('100%');
        } else {
            setWidth(data?.embedData?.embedWidth || '100%');
        }
    }, [data?.embedData?.embedWidth, value]);

    const iframe = () => {
        if (data?.embedData?.isResponsive) {
            if (![PLAN_TYPES.ENTERPRISE].includes(studio?.plan)) {
                return `<div style="display: flex; align-items:center; justify-content:center;"><iframe src="${src}" frameborder="0" allow="autoplay;fullscreen;picture-in-picture" style="position:absolute;top:0;left:0;width:${width}${(value === 'nonRes' && !data.embedData.embedWidth) || value === 'res' ? '' : 'px'};height:${height}${(value === 'nonRes' && !data.embedData.embedHeight) || value === 'res' ? '' : 'px'};" title="${data?.title}"></iframe></div>`;
            } else {
                return `<div style="display: flex; align-items:center; justify-content:center;"><iframe src="${src}&uid=***&username=***" frameborder="0" allow="autoplay;fullscreen;picture-in-picture" style="position:absolute;top:0;left:0;width:${width}${(value === 'nonRes' && !data.embedData.embedWidth) || value === 'res' ? '' : 'px'};height:${height}${(value === 'nonRes' && !data.embedData.embedHeight) || value === 'res' ? '' : 'px'};" title="${data?.title}"></iframe></div>`;
            }
        } else {
            if (![PLAN_TYPES.ENTERPRISE].includes(studio?.plan)) {
                return `<iframe src="${src}" frameborder="0" allow="autoplay;fullscreen;picture-in-picture" style="display: block;margin:auto;width:${width}${(value === 'nonRes' && !data.embedData.embedWidth) || value === 'res' ? '' : 'px'};height:${height}${(value === 'nonRes' && !data.embedData.embedHeight) || value === 'res' ? '' : 'px'};" title="${data?.title}"></iframe>`;
            } else {
                return `<iframe src="${src}&uid=***&username=***" frameborder="0" allow="autoplay;fullscreen;picture-in-picture" style="display: block;margin:auto;width:${width}${(value === 'nonRes' && !data.embedData.embedWidth) || value === 'res' ? '' : 'px'};height:${height}${(value === 'nonRes' && !data.embedData.embedHeight) || value === 'res' ? '' : 'px'};" title="${data?.title}"></iframe>`;
            }
        }
    };

    useEffect(() => {
        if (data?.embedData?.embedHtml) {
            setEmbedUrl(data?.embedData?.embedHtml);
        } else {
            setEmbedUrl(iframe());
        }
        setData({
            ...data,
            embedData: {
                ...data?.embedData,
                embedHtml: iframe(),
                src: src,
            },
        });
    }, [
        src,
        isChapter,
        embedUrl,
        data?.embedData?.embedHeight,
        data?.embedData?.embedWidth,
        value,
        data?.embedData?.embedHtml,
        iframe(),
    ]);

    useEffect(() => {
        setValue(data?.embedData?.isResponsive ? 'res' : 'nonRes');
    }, [data?.embedData?.isResponsive]);

    const onChangeRadio = async (e) => {
        if (isChapter || content?.id === 'create' || !content?.id) {
            setData({ ...data, embedData: { ...data?.embedData, isResponsive: e.target.value === 'res' } });
            setData({ ...data, embedData: { ...data?.embedData, isResponsive: e.target.value === 'res' } });
            return;
        } else
            try {
                if (content?.id !== 'create' || !content?.id) {
                    await updateContent({
                        ...content,
                        embedData: {
                            ...data?.embedData,
                            isResponsive: e.target.value === 'res',
                        },
                    });
                }
                toast.success('埋め込みコードを更新しました。', { autoClose: 3000 });
            } catch (e) {
                console.log(e);
            }
    };

    const onChangeWidthHeight = async (e, filed: string) => {
        const inputValue = e.target.value.replace(/^0+/, '');
        setData({ ...data, embedData: { ...data?.embedData, [filed]: inputValue.toString() } });
    };
    const onBlurToChangeWidthHeight = async (e, filed: string) => {
        if (isChapter || !content?.id || content?.id === 'create') return;
        const inputValue = e.target.value.replace(/^0+/, '');
        {
            try {
                if (content?.id !== 'create') {
                    await updateContent({
                        ...content,
                        embedData: {
                            ...data?.embedData,
                            [filed]: inputValue.toString(),
                        },
                    });
                }
                toast.success('埋め込みコードを更新しました。', { autoClose: 3000 });
            } catch (e) {
                console.log(e);
            }
        }
    };

    const onCopyEmbedCode = () => {
        copy(iframe());
        if (iframe()) {
            toast.success('埋め込みコードをコピーしました。', { autoClose: 3000 });
        } else {
            toast.error('埋め込みコードがありません。', { autoClose: 3000 });
        }
    };

    const onPreviewChapter = async () => {
        if ([PLAN_TYPES.ENTERPRISE].includes(studio?.plan)) return;
        onSaveContent();
        const nickname = studio?.studioId ? studio?.studioId : userInfo?.id;
        await TokenApi.create({ contentId, chapterId })
        .then(({ data }) => {
                const token = data.data.token;
                
                
                const url = ROIDEMIA_URL + `/u/${nickname}/c/${contentId}/s/${chapterId}?token=${token}`;

                openNewTab(url)
            })
            .catch((e) => {
                toast.error(e, { autoClose: 3000 });
            });
    };

    const onPreviewEmbed = async () => {
        onSaveContent();
        const nickname = studio?.studioId ? studio?.studioId : userInfo?.id;
        await TokenApi.create({ contentId, chapterId })
            .then(({ data }) => {
                const token = data.data.token;

                const url = ROIDEMIA_URL + `/u/${nickname}/embed?content_id=${contentId}&chapter_id=${chapterId}&token=${token}`;

                openNewTab(url)
            })
            .catch((e) => {
                toast.error(e, { autoClose: 3000 });
            });
    };

    return (
        <div className="relative w-full bg-white rounded">
            <div
                className={classNames('p-2 min-w-[330px]', {
                    disable: isLooked,
                })}
            >
                <div className="mb-1 text-sm">埋め込みコード</div>
                <CssTextField
                    size={'small'}
                    fullWidth
                    multiline
                    rows={3}
                    inputProps={{
                        style: {
                            fontSize: '13px',
                        },
                    }}
                    value={iframe()}
                />
                <CustomizedRadios group={GroupButton} onChange={(e) => onChangeRadio(e)} value={value} />
                <div className="flex items-center text-center text-gray-500 justify-items-center">
                    <CssTextField
                        onBlur={(e) => onBlurToChangeWidthHeight(e, 'embedWidth')}
                        type={'number'}
                        size={'small'}
                        placeholder={'幅'}
                        disabled={value === 'res'}
                        value={width}
                        onChange={(e) => onChangeWidthHeight(e, 'embedWidth')}
                    />
                    <span className={'mx-1'}>x</span>
                    <CssTextField
                        onBlur={(e) => onBlurToChangeWidthHeight(e, 'embedHeight')}
                        type={'number'}
                        size={'small'}
                        placeholder={'高さ'}
                        disabled={value === 'res'}
                        value={height}
                        onChange={(e) => onChangeWidthHeight(e, 'embedHeight')}
                    />
                    <span className="ml-1 text-sm">Pixel</span>
                </div>

                <div className="flex gap-3">
                    <Button
                        variant="contained"
                        onClick={() => !isLooked && onCopyEmbedCode()}
                        endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                        fullWidth
                        size={'small'}
                        className={classNames('mt-2 mx-auto', {
                            disable: isLooked,
                        })}
                    >
                        コピー
                    </Button>

                    {[PLAN_TYPES.ENTERPRISE].includes(studio?.plan) ? (
                        <>
                            {isChapter && (
                                <Button
                                    variant="contained"
                                    onClick={() => onSave('preview')}
                                    fullWidth
                                    size={'small'}
                                    endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                                    className={'mt-2 mx-auto'}
                                >
                                    プレビュー
                                </Button>
                            )}
                            {!isChapter && (
                                <Button
                                    variant="contained"
                                    onClick={() => onPreviewOnContent('preview')}
                                    fullWidth
                                    size={'small'}
                                    className={'mt-2 mx-auto'}
                                >
                                    プレビュー
                                </Button>
                            )}
                        </>
                    ) : (
                        <Button
                            variant="contained"
                            endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                            fullWidth
                            size={'small'}
                            className={classNames('mt-2 mx-auto', {
                                disable: isLooked,
                            })}
                            onClick={() => {
                                copy(embedLink);
                                toast.success('URLをコピーしました。', { autoClose: 3000 });
                            }}
                        >
                            URLのみをコピー
                        </Button>
                    )}
                </div>
                <div className="flex gap-3">
                    {createChapter !== 'createChapter' && ![PLAN_TYPES.ENTERPRISE].includes(studio?.plan) && (
                        <>
                            <Button
                                variant="contained"
                                endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                                fullWidth
                                size={'small'}
                                className={classNames('mt-2 mx-auto', {
                                    disable: isLooked,
                                })}
                                onClick={() => onPreviewEmbed()}
                            >
                                埋め込みプレビュー
                            </Button>
                            <Button
                                variant="contained"
                                endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                                fullWidth
                                size={'small'}
                                className={classNames('mt-2 mx-auto', {
                                    disable: isLooked,
                                })}
                                onClick={() => onPreviewChapter()}
                            >
                                プレビュー
                            </Button>
                        </>
                    )}
                </div>
                {[PLAN_TYPES.ENTERPRISE].includes(studio?.plan) && (
                    <div className="mt-1">
                        <Link
                            href={embedLink}
                            target="_blank"
                            className="inline-block overflow-hidden text-ellipsis whitespace-nowrap max-w-xs hover:underline text-[13px] pt-[5px]"
                            title={embedLink}
                        >
                            埋め込みURL
                        </Link>
                        <TextField
                            variant="outlined"
                            contentEditable={false}
                            size="small"
                            value={embedLink}
                            className={`w-full`}
                            placeholder={'Deep link URL'}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment
                                        position="start"
                                        className={'cursor-copy'}
                                        onClick={() => {
                                            copy(embedLink);
                                            toast.success('URLをコピーしました。', { autoClose: 3000 });
                                        }}
                                    >
                                        <FileCopyIcon className={'hover:text-sky-500'} />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </div>
                )}
            </div>
            {isLooked && (
                <div
                    className={classNames(
                        ' p-2 flex  items-center justify-center rounded-md pointer-events-none absolute inset-0 z-10'
                    )}
                >
                    <Image
                        src={iconImg.lockIcon}
                        alt={'lock'}
                        width={25}
                        height={27}
                        className={'bg-white p-1 rounded-md'}
                    />
                </div>
            )}
        </div>
    );
}

export default EmbedComp;
