import React, { useEffect, useMemo, useState } from 'react';
import Button from '@mui/material/Button';
import InputAndImageContent from './InputAndImageContent';
import BillingContentDialog from '@src/components/Content/dialog/BillingContentDialog';
import useContent from '@src/hooks/useContent';
import useStructureData from '@src/hooks/useStructureData';
import { useAtom, useAtomValue } from 'jotai';
import { useRouter } from 'next/router';
import MentoroidListContent from '@src/components/Content/MentoroidListContent';
import { Content, ContentState } from '@src/types/content';
import AddImageContentDialog from '@src/components/Content/dialog/AddImageContentDialog';
import axios from 'axios';
import { LoadingPageCustom } from '@src/components/custom/LoadingPageCustom';
import { toast } from 'react-toastify';
import { initialState } from '@src/constants/content';
import useSetFieldContent from '@src/hooks/useSetFieldContent';
import { CONTENTS } from '@src/auth/urls';
import { selectedFolderAtom } from '@src/store/atom/selectedFolder.atom';
import { useGetChapterByContentId } from '@src/hooks/useGetChaptersByContentId';
import moment from 'moment';
import ChapterBannerContent from '@src/components/Content/ChapterBannerContent';
import DeepLink from '@src/components/custom/DeepLink';
import useFolder from '@src/hooks/useFolders';
import useCheckDirty from '@src/hooks/useCheckDirty';
import SaveIcon from '@mui/icons-material/Save';
import AddBannerDialog from '@src/components/Home/Modals/AddBannerDialog';
import { useCharacters } from '@src/hooks/useCharacters';
import { LockContent } from '@src/components/base/lockContent/LockContent';
import { FormControlLabel } from '@mui/material';
import { BillingOptionContent } from '@src/components/Content/dialog/BillingOptionContent';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import CustomizedSwitch from '@src/components/base/CustomizedSwitch';
import { isProd, STATUS } from '@src/configs/constants';
import { updateContent } from '@src/common/commonApis/contentsApi';
import { saveError, saveSuccess } from '@src/utils/toastStatus';
import { changeStateValueSetting } from '@src/common/chapterPurchaseSetting';
import ListButtonAddNewTypeOfChapter from '@src/components/Content/custom/ListButtonAddNewTypeOfChapter';
import AddIcon from '@mui/icons-material/Add';
import { chapterIndex } from '@src/common/getMaxChapterIndex';
import SeparateCustom from '@src/components/custom/SeparateCustom';
import { PLAN_TYPES } from '@src/constants/plan';
import classNames from 'classnames';
import { useAppSelector } from '@src/redux/store';
import LookIcon from '../Icons/LookIcon';
import ContentVisibility from './Partials/ContentVisibility';
import openNewTab from '@src/utils/other/openNewTab';

interface MainContentProps {
    id: string;
    subFolder?: string;
}

function MainContent({ id, subFolder }: MainContentProps) {
    useStructureData();
    useCharacters();
    const selectedFolder = useAtomValue(selectedFolderAtom);
    const router = useRouter();
    const courseId = router.query.contentId as string;
    const { content, setContent, loading: contentLoading } = useContent(id);
    const [openBilling, setOpenBilling] = useState(false);
    const [openUploadImage, setOpenUploadImage] = useState(false);
    const [state, setState] = useState<ContentState>(initialState);
    const [addBanner, setAddBanner] = useState(false);
    const { characters } = useCharacters();
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan);
    }, [studio]);

    useEffect(() => {
        if (content?.userId && studio?.id) {
            if (content?.userId !== studio?.id) {
                router.push('/contents');
            }
        }
    }, [content, studio, router]);

    const cubeOptionDraft = {
        basic: {
            freeAll: state.freeAll,
            waitForFree: state.waitForFree,
            purchaseAll: state.purchaseAll,
        },
        chapter: {
            free: state.freeData,
            waitForFree: state.waitForFreeData,
            purchase: state.purchaseData,
            listChanged: state.listChanged || [],
            changed: state.changed,
        },
        cube: state.cube,
    };
    const { chapters, setChapters } = useGetChapterByContentId(id, cubeOptionDraft);
    const [contentId, setContentId] = useState<string>('');
    const [deeplink, setDeeplink] = useState<string>('');
    useFolder();
    const { setFieldContent } = useSetFieldContent({
        setState,
        content,
        setContentId,
        setDeeplink,
        id,
    });
    const { isDirty } = useCheckDirty({ content, state });
    const handleChangeState = (field: string) => (value: any) => {
        const newValue = changeStateValueSetting(field, value, state, chapters);
        if (newValue != null) {
            const _state = { ...state };
            _state[field] = newValue;
            setState(_state);
        }
    };

    const handleChangeIsAbleComment = async (e) => {
        if (id === 'create') {
            handleChangeState('isAbleComment')(!state.isAbleComment);
            return;
        }
        try {
            const _content: Content = { ...content, isAbleComment: !content.isAbleComment };
            setContent(_content);
            await updateContent(_content);
            saveSuccess();
        } catch (e) {
            setContent(content);
            saveError();
            console.log(e);
        }
    };

    const handleChangeIsAbleSkip = async (e) => {
        if (id === 'create') {
            handleChangeState('isAbleSkip')(!state.isAbleSkip);
            return;
        }
        try {
            const _content: Content = { ...content, isAbleSkip: !content.isAbleSkip };
            setContent(_content);
            await updateContent(_content);
            saveSuccess();
        } catch (e) {
            setContent(content);
            saveError();
            console.log(e);
        }
    };

    const handleChangeStatus = async (value: string) => {
        if (id === 'create') {
            handleChangeState('viewOptions')([value]);
            return;
        }
        try {
            const _content: Content = { ...content, viewOptions: [value] };
            setContent(_content);
            await updateContent(_content);
            saveSuccess();
        } catch (e) {
            setContent(content);
            saveError();
            console.log(e);
        }
    };

    // const dataStructureIds = useMemo(() => selectedDataStructureContent.map((data) => data.id), [selectedDataStructureContent]);
    const _content: Content = useMemo(() => {
        return {
            ...content,
            title: state.title,
            imageTitle: state.imageTitle,
            description: state.description,
            deeplink,
            mentoroids: characters?.filter((item) => item?.isChecked)?.map((c) => c.id) ?? content?.mentoroids ?? [],
            thumbnail: state.thumb,
            // dataStructureIds,
            cubeOptions: {
                cube: state.cube,
                basic: {
                    waitForFree: state.waitForFree,
                    freeAll: state.freeAll,
                    purchaseAll: state.purchaseAll,
                },
                chapter: {
                    free: state.freeData,
                    purchase: state.purchaseData,
                    waitForFree: state.waitForFreeData,
                },
            },
            viewOptions: state.viewOptions,
            releaseOptions: state.releaseOptions,
            // categoriesId: state.categoriesId,
            isAbleComment: state.isAbleComment,
            isAbleSkip: state.isAbleSkip,
            defaultMode: state.defaultMode,
            categories: state.categoriesId?.map((id: string, index: number) => {
                return { id, index };
            }),
            adviceC: state.adviceC,
            schoolAI: state.schoolAI,
            businessB: state.businessB,
            embedData: {
                ...content?.embedData,
                embedHtml: state.embedData?.embedHtml,
                src: state.embedData?.src,
                embedHeight: state.embedData?.embedHeight,
                embedWidth: state.embedData?.embedWidth,
                isResponsive: state.embedData?.isResponsive,
            },
            separateSettings: {
                ...content?.separateSettings,
                title: state.separateSettings?.title,
                description: state.separateSettings?.description,
                thumbnail: state.separateSettings?.thumbnail,
            },
        };
    }, [state, chapters]);

    const handleSave = async (type?: string) => {
        const prodMode = state.viewOptions?.includes(STATUS.public);
        handleChangeState('saveLoading')(true);
        const checkHasChar = Boolean(content?.mentoroids?.length);
        if (!state.title) {
            handleChangeState('saveLoading')(false);
            toast.error('タイトルを入力してください。', { autoClose: 3000 });
            return;
        }
        if (!checkHasChar && prodMode) {
            handleChangeState('saveLoading')(false);
            toast.error('メンタロイドを選択してください。', { autoClose: 3000 });
            return;
        }
        if (!state.thumb && prodMode) {
            handleChangeState('saveLoading')(false);
            toast.error('サムネイルを選択してください。', { autoClose: 3000 });
            return;
        }
        if (
            !_content?.embedData?.isResponsive &&
            (!_content?.embedData?.embedHeight || !_content?.embedData?.embedWidth)
        ) {
            handleChangeState('saveLoading')(false);
            toast.error('埋め込みコードのサイズを入力してください。', { autoClose: 3000 });
            return;
        }
        try {
            if (id === 'create') {
                const createContent = {
                    ..._content,
                    id: contentId,
                    folderId: subFolder ? subFolder : selectedFolder?.id,
                    embedData: {
                        ..._content.embedData,
                        embedWidth: _content.embedData?.isResponsive ? '100%' : _content.embedData?.embedWidth,
                        embedHeight: _content.embedData?.isResponsive ? '100%' : _content.embedData?.embedHeight,
                    },
                    separateSettings: {
                        ..._content.separateSettings,
                        thumbnail: _content.separateSettings?.thumbnail,
                        description: _content.separateSettings?.description,
                        title: _content.separateSettings?.title,
                    },
                };
                await axios.post(`${CONTENTS}/create`, createContent);
                subFolder ? await router.push(`/contents/?folder=${subFolder}`) : await router.push('/contents');
            } else {
                setContent(_content);
                await axios.post(`${CONTENTS}/update`, _content);
            }
            toast.success('保存しました', { autoClose: 3000 });
        } catch (e) {
            setContent(content);
            console.log(e);
        } finally {
            handleChangeState('saveLoading')(false);
        }
    };

    const onOpenPreview = (type: string) => {
        if (!content?.viewOptions?.includes('productionMode')) {
            toast.error('プレビューはラボへ公開でのみご利用いただけます。', { autoClose: 3000 });
            return;
        }
        if (type === 'preview') {
            if (isProd()) {
                openNewTab(`https://embed.geniam.com/run/${contentId}`);
            } else {
                openNewTab(`https://embed-stg.geniam.com/run/${contentId}`);
            }
        }
    };

    const handleOnClickCreateChapter = (event) => {
        event.preventDefault();
        if (event.metaKey || event.ctrlKey) {
            openNewTab(
                !subFolder
                    ? `/contents/${contentId}/createChapter`
                    : `/contents/subFolder/${subFolder}/subContent/${contentId}/createChapter`
            );
        } else {
            router.push(
                !subFolder
                    ? `/contents/${contentId}/createChapter`
                    : `/contents/subFolder/${subFolder}/subContent/${contentId}/createChapter`
            );
        }
    };

    const isEnterprise = useMemo(() => {
        return [PLAN_TYPES.ENTERPRISE].includes(studio?.plan);
    }, [studio]);

    const status = useMemo(() => {
        if (content?.viewOptions?.includes(STATUS.public)) return STATUS.public;
        if (content?.viewOptions?.includes(STATUS.private)) return STATUS.private;
        if (content?.viewOptions?.includes(STATUS.unlisted)) return STATUS.unlisted;
        return STATUS.private;
    }, [content]);

    moment.locale('ja', { weekdaysShort: ['日', '月', '火', '水', '木', '金', '土'] });
    return (
        <div className={classNames('relative w-full p-5 overflow-hidden')}>
            {(state?.saveLoading || contentLoading) && <LoadingPageCustom />}
            <div className="flex flex-wrap w-full gap-6 mb-5">
                <div className={'md:min-w-[100%] lg:min-w-[50%] xl:min-w-[30%]'}>
                    {id === 'create' && (
                        <Button
                            className="mb-6 font-bold capitalize"
                            variant="contained"
                            endIcon={<SaveIcon />}
                            onClick={() => handleSave()}
                            disabled={!isDirty}
                        >
                            保存
                        </Button>
                    )}
                    <div className={'flex flex-col'}>
                        <InputAndImageContent
                            contentId={id}
                            handleChangeState={handleChangeState}
                            state={state}
                            setOpen={setOpenUploadImage}
                            open={openUploadImage}
                            setState={setState}
                            content={content ?? _content}
                        />
                        <SeparateCustom
                            separate={content}
                            setSeparate={setContent}
                            state={state}
                            setState={setState}
                            user_id={userInfo?.id}
                            forType={'content'}
                        />
                    </div>
                </div>
                <div>
                    <div className={'mt-[10px] flex items-center justify-between'}>
                        <MentoroidListContent
                            content={content}
                            characters={characters}
                            contentLoading={contentLoading}
                        />
                    </div>
                </div>
                <div className="max-w-[430px]">
                    <div className="mb-3">
                        <DeepLink
                            inContent={true}
                            link={deeplink}
                            showQRCode={state.showQRCode}
                            setShowQRCode={handleChangeState('showQRCode')}
                        />
                    </div>
                    {!isEnterprise && (
                        <>
                            <div className="my-2 text-sm text-black">ステータス</div>
                            <ContentVisibility className="mb-3" value={status} onChange={handleChangeStatus} />

                            <div className="my-2 text-sm text-black">課金種別</div>
                            <BillingOptionContent
                                setOpenBilling={setOpenBilling}
                                courseId={courseId}
                                cube={state.cube}
                            />

                            <LockContent
                                isLocked={[PLAN_TYPES.FREE].includes(studio?.plan)}
                                className="flex-row-reverse justify-end flex-none py-0 pr-0 mt-2 w-fit"
                            >
                                <FormControlLabel
                                    labelPlacement="start"
                                    control={
                                        <CustomizedSwitch
                                            checked={state.isAbleComment}
                                            onChange={handleChangeIsAbleComment}
                                        />
                                    }
                                    label="コメント機能のデフォルト設定"
                                    className="gap-4 m-0 mt-2"
                                />
                            </LockContent>
                            <LockContent
                                className="flex-row-reverse justify-end flex-none py-0 pr-0 mt-2 w-fit"
                            >
                                <FormControlLabel
                                    labelPlacement="start"
                                    control={
                                        <CustomizedSwitch
                                            checked={state.isAbleSkip}
                                            onChange={handleChangeIsAbleSkip}
                                        />
                                    }
                                    label="シナリオスキップ"
                                    className="gap-4 m-0 mt-2"
                                />
                            </LockContent>
                        </>
                    )}
                </div>
            </div>
            {content && (
                <>
                    <div className={'flex items-center gap-2 pb-2'}>
                        <Button
                            className="capitalize h-9 font-bold text-xs min-w[40px]"
                            variant="contained"
                            startIcon={<AddIcon className="w-4" />}
                            onClick={handleOnClickCreateChapter}
                        >
                            シナリオ
                        </Button>
                        <Button
                            className={classNames('capitalize text-xs h-9 font-bold', {
                                disable: isLooked,
                            })}
                            variant="contained"
                            onClick={() => !isLooked && setAddBanner(true)}
                            startIcon={<AddIcon className="w-4" />}
                            endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                        >
                            <div className="flex items-center text-center">バナー</div>
                        </Button>
                        <ListButtonAddNewTypeOfChapter
                            isLink={true}
                            className={''}
                            maxIndex={chapterIndex(chapters)}
                            contentId={contentId}
                        />
                        <ListButtonAddNewTypeOfChapter
                            className={'flex gap-2'}
                            maxIndex={chapterIndex(chapters)}
                            contentId={contentId}
                        />
                    </div>
                    <div className="py-0.5 pb-2 ">
                        <ChapterBannerContent
                            chapters={chapters}
                            setChapters={setChapters}
                            contentId={id}
                            cubeDefault={state.cube}
                            state={state}
                            setState={setState}
                        />
                    </div>
                </>
            )}
            <BillingContentDialog
                open={openBilling}
                setOpen={setOpenBilling}
                state={state}
                setState={setState}
                content={content}
                setContent={setContent}
                chapters={chapters}
                setChapters={setChapters}
            />
            <AddBannerDialog
                maxIndex={chapterIndex(chapters)}
                contentId={id}
                isCreate
                open={addBanner}
                setOpen={setAddBanner}
            />
            <AddImageContentDialog
                contentId={id}
                open={openUploadImage}
                setOpen={setOpenUploadImage}
                state={state}
                handleChangeState={handleChangeState}
                setState={setState}
                content={content}
            />
        </div>
    );
}

export default MainContent;
