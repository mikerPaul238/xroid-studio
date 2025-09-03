import React, { Dispatch, MutableRefObject, SetStateAction, useEffect, useMemo, useState } from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { blocksAtom } from '@src/store/atom/blocks.atom';
import { cloneDeep, includes, toNumber, uniqBy } from 'lodash';
import { createDataChapter, updateDataChapter } from '@src/common/commonApis/chaptersApi';
import normalizeBlocks from '@src/utils/blocks/normalizeBlocks';
import { useRouter } from 'next/router';
import 'react-datepicker/dist/react-datepicker.css';
import 'moment/locale/it.js';
import { useGetChapterByContentId } from '@src/hooks/useGetChaptersByContentId';
import { toast } from 'react-toastify';
import { toDate } from '../../../../../common/date';
import { customBlocks } from '@src/common/customBlocks';
import { getDeeplink } from '@src/common/deeplink';
import { genId } from 'cf-gen-id';
import { Chapter, Character, DataStructure, DataStructureItem } from '@src/types/types';
import { getContentById, updateContent } from '@src/common/commonApis/contentsApi';
import useLastSavedDate from '@src/hooks/useLastSavedDate';
import { saveButtonPropsAtom } from '@src/components/Layout/Header/SaveButton';
import { chapterIndex } from '@src/common/getMaxChapterIndex';
import useContent from '@src/hooks/useContent';
import PageTransferConfirmationDialog from '@src/components/DialogCustom/PageTransferConfirmationDialog';
import isEqual from 'react-fast-compare';
import { useCharacters } from '@src/hooks/useCharacters';
import { selectedCharacterInContentAtom } from '@src/store/atom/selectedCharacterInContent.atom';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { selectedStructureFolderAtom } from '@src/store/atom/selectedFolder.atom';
import { deleteDataStructureItem } from '@src/common/commonApis/dataStructure';
import { getId } from '@src/common/getId';
import { useStructureDataAtom } from '@src/store/atom/structureData.atom';
import { BlockChatGptVersionSetting, BlockChatGptVersionUserChoice } from '@src/types/block';
import CubeInputComp from '@src/components/custom/chapter/contents/component/CubeInputComp';
import ChapterTitleComp from '@src/components/custom/chapter/contents/component/ChapterTitleComp';
import { setCharsInContent } from '@src/components/custom/chapter/contents/common/setCharsInConten';
import { hasVersionAtom } from '@src/store/atom/hasVersion.atom';
import { catchErrorWhenSaveChapter } from '@src/common/catchErrorWhenSaveChapter';
import { getIdInValidVideo } from '@src/common/getIdInValidVideo';
import { createAndUpdateDataStructureAtChapter } from '@src/components/custom/chapter/createAndUpdateDataStructureAtChapter';
import { dataStructureItems } from '@src/components/custom/chapter/customDataStructureItems';
import { changeChapter } from '@src/components/custom/chapter/switchChapter';
import MRoidAndUroidComp from '@src/components/custom/chapter/contents/component/MRoidAndUroidComp';
import DeepLink from '../../DeepLink';
import CustomizedSwitch from '@src/components/base/CustomizedSwitch';
import CollapseTitle from '@src/components/custom/chapter/contents/component/CollapseTitle';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { IconButton } from '@mui/material';
import { useSetViewOptionByContent } from '@src/hooks/useSetViewOptionByContent';
import { VirtuosoHandle } from 'react-virtuoso';
import { chapterErrorAtom, updateChapterErrorAtom } from '@src/store/atom/chapterError.atom';
import { isShowTabPanelAtom } from '@src/store/atom/isShowTabPanel';
import useGetStructFolders from '@src/hooks/useGetStructFolders';
import { structureIdInnChapterAtom } from '@src/store/atom/structureIdsInChapter.atom';
import { FULL_FIELD_UROID, IMAGE_TYPE_UROID, PROMPT_TYPES, LLM_VERSION_SETTING, STATUS } from '@src/configs/constants';
import useStructureData from '@src/hooks/useStructureData';
import EmbedComp from '@src/components/custom/chapter/contents/component/EmbedComp';
import useEnecolors from '@src/hooks/useEnecolors';
import useAdminEnecolors from '@src/hooks/useAdminEnecolor';
import { useGetAllUserEnecolor } from '@src/hooks/useGetAllUserEnecolor';
import useBlocks from '@src/hooks/useBlocks';
import CollapseSeparateSetting from '@src/components/custom/chapter/contents/component/CollapseSeparateSetting';
import { ROIDEMIA_URL } from '../../../../constants';
import { PLAN_TYPES } from '@src/constants/plan';
import { useAppSelector } from '@src/redux/store';
import { mapDataToAddIndex } from '@src/common/mapDataToAddIndex';
import { handleAddBlock } from '@src/components/custom/chapter/contents/common/handleAddBlock';
import { AI_FEE } from '@src/constants/chapter';
import openNewTab from '@src/utils/other/openNewTab';

type props = {
    subFolderId?: string | string[];
    loading: boolean;
    setLoading: Dispatch<SetStateAction<boolean>>;
    chapter: Chapter;
    setChapter: Dispatch<SetStateAction<Chapter>>;
    oldChapter: Chapter;
    virtuosoRef: MutableRefObject<VirtuosoHandle>;
    setIsFullFieldUroid?: Dispatch<SetStateAction<boolean>>;
};

let id = genId({ size: 16 });

function HeaderScenario({
    subFolderId,
    loading,
    setLoading,
    chapter,
    oldChapter,
    setChapter,
    virtuosoRef,
    setIsFullFieldUroid,
}: props) {
    const router = useRouter();
    const contentId = router.query.contentId as string;
    const [blocks, setBlocks] = useAtom(blocksAtom);
    const [contentData, setContentData] = useState<any>({});
    const [openInput, setOpenInput] = useState<boolean>(false);
    const [valueInput, setValueInput] = useState<number>(0);
    const { content } = useContent(contentId);
    const { chapters, loadingChapters } = useGetChapterByContentId(contentId as string);
    const chapterId = router.query.createChapter as string;
    const { oldBlocks } = useBlocks(chapterId);

    const [showQRCode, setShowQRCode] = useState<boolean>(false);
    const [loadingImg, setLoadingImg] = useState(false);
    const [collapse, setCollapse] = useState(true);
    const listOnlyChapter = chapters?.length ? chapters?.filter((i) => !i.isBanner) : [];
    // lastSaved
    const [lastSaved, setLastSaved] = useLastSavedDate();
    const [isShowDialog, setIsShowDialog] = useState<boolean>(false);
    const [isSwitch, setIsSwitch] = useState<string>('');
    const [pathName, setPathName] = useState<string>('');
    const [selectedCharsInContent, setSelectedCharacterContent] = useAtom(selectedCharacterInContentAtom);
    const [selectedCharsInContentState, setSelectedCharacterContentState] = useState<Character[]>([]);
    const { characters } = useCharacters();
    const [theLatestChapter, setTheLatestChapter] = useState<Chapter>({});
    const [checkIsCreate, setCheckIsCreate] = useState<boolean>(true);
    const [userInfo] = useAtom(userAtomWithStorage);
    const [selectedStructFolder] = useAtom(selectedStructureFolderAtom);
    const [listDataStructure] = useStructureDataAtom();
    const [isGetListDataStructure, setIsGetListDataStructure] = useState<boolean>(false);
    const contentStructItems = listDataStructure?.find((item) => item?.contentId === contentId)?.items || [];
    const [, setHasVer] = useAtom(hasVersionAtom);
    const [checkThumb, setCheckThumb] = useState<boolean>(false);
    const setChapterError = useSetAtom(chapterErrorAtom);
    const setIsShowTabPanel = useSetAtom(isShowTabPanelAtom);
    const updateChapterError = useSetAtom(updateChapterErrorAtom);
    const setIds = useSetAtom(structureIdInnChapterAtom);
    const studio = useAppSelector((state) => state.studioReducer.studio);

    useStructureData();
    useEnecolors();
    const { adminEnecolors } = useAdminEnecolors();
    useGetAllUserEnecolor(adminEnecolors);

    useEffect(() => {
        setIds(chapter?.dataStructureIds);
    }, [chapter?.dataStructureIds]);

    useGetStructFolders();

    useEffect(() => {
        setChapterError({});
    }, []);
    const arraysEqual = (arr1, arr2) => {
        if (arr1.length !== arr2.length) return false;
        return arr1.every((obj1, index) => obj1.id === arr2[index].id && isEqual(obj1.data, arr2[index].data));
    };
    const compareBlocks = useMemo(() => {
        if (chapter && oldChapter && blocks && oldBlocks)
            return isEqual(chapter, oldChapter) && arraysEqual(blocks, oldBlocks);
    }, [chapter, oldChapter, blocks, oldBlocks]);

    const embedLink = useMemo(() => {
        if (![PLAN_TYPES.ENTERPRISE].includes(studio?.plan)) {
            let nickname = studio?.studioId ? studio?.studioId : userInfo?.id;
            return ROIDEMIA_URL + `/u/${nickname}/embed?content_id=${contentId}&chapter_id=${chapterId}`;
        } else {
            return ROIDEMIA_URL + `/e/kuden/embed?content_id=${contentId}&chapter_id=${chapterId}&username=***&uid=***`;
        }
    }, [contentId, chapterId, studio, userInfo]);

    const chapterLink = useMemo(() => {
        let nickname = studio?.studioId ? studio?.studioId : userInfo?.id;
        return ROIDEMIA_URL + `/u/${nickname}/c/${contentId}/s/${chapterId}`;
    }, [contentId, chapterId, studio, userInfo]);

    useEffect(() => {
        if (
            chapter?.thumbnail ||
            !chapter?.isPublicByContent ||
            (chapter?.isPublicByContent && !content?.viewOptions?.includes('productionMode'))
        )
            setCheckThumb(false);
    }, [chapter?.thumbnail, chapter?.isPublicByContent, content?.viewOptions]);

    useSetViewOptionByContent(content?.viewOptions, setChapter, chapter);

    useEffect(() => {
        if (chapters?.length) {
            const _theLatestChapter = chapters.at(-1);
            setTheLatestChapter(_theLatestChapter);
        }
    }, [chapters]);

    useEffect(() => {
        if (chapterId === 'createChapter' && !checkIsCreate) {
            // setTheLatestChapter(chapter)
            if (!subFolderId) {
                router.push(`/contents/${contentId}/${theLatestChapter.id}`);
            } else {
                router.push(`/contents/subFolder/${subFolderId}/subContent/${contentId}/${theLatestChapter.id}`);
            }
        }
    }, [theLatestChapter]);
    const chars = useMemo(() => {
        const contentChars = characters?.filter((item) => content?.mentoroids?.find((id) => item?.id === id));
        const chapterChars = characters?.filter((item) => chapter?.mentoroids?.find((id) => item?.id === id));
        return uniqBy(contentChars?.concat(chapterChars), 'id');
    }, [characters, content?.mentoroids, chapter?.mentoroids]);

    useEffect(() => {
        const _chars = chars?.map((item) => {
            return {
                ...item,
                isShow:
                    chapterId == 'createChapter' ? true : !!chapter?.actionCharacterIds?.find((id) => item?.id === id),
                isChecked:
                    chapterId == 'createChapter'
                        ? true
                        : !!chapter?.mentoroids?.concat(chapter?.uRoidTemplateIds).find((id) => item?.id === id),
            };
        });
        setSelectedCharacterContent(_chars);
        setSelectedCharacterContentState(_chars);
    }, [characters, content?.mentoroids, chapter?.actionCharacterIds]);

    const isDirtyChapter = useMemo(() => {
        let _chapter = { ...chapter } as Chapter;
        if (chapterId === 'createChapter') return true;
        if (content?.viewOptions?.includes('productionMode')) {
            _chapter = {
                ..._chapter,
                viewOptions: _chapter?.viewOptions?.filter((item) => item !== 'productionMode'),
            };
        }

        const { embedData: _, ...newChapter } = cloneDeep(_chapter ?? {});
        const { embedData: __, ..._oldChapter } = cloneDeep(oldChapter ?? {});

        return (
            !isEqual(oldBlocks, blocks) ||
            !isEqual(newChapter, _oldChapter) ||
            !isEqual(chapter?.uRoidTemplateId, oldChapter?.uRoidTemplateId)
        );
    }, [
        oldBlocks,
        blocks,
        chapter,
        oldChapter,
        chapterId,
        checkIsCreate,
        oldChapter?.uRoidTemplateId,
        chapter?.uRoidTemplateId,
    ]);
    const link = async (contentId, chapterId) => {
        try {
            return await getDeeplink({ contentId, chapterId });
        } catch (err) {
            console.log(err);
            return { deeplink: '' };
        }
    };

    useEffect(() => {
        router.beforePopState((cb) => {
            if (window['isDirtyChapter']) {
                setIsShowDialog(true);
                setPathName(cb.as);
                return false;
            }
            if (includes(cb.as ?? '', chapterId)) {
                router.push(`/contents/${contentId}/${chapterId}`);
                setIsShowDialog(false);
                setPathName('');
                return;
            }
            setIsShowDialog(false);
            setPathName('');
            return true;
        });
    }, []);

    useEffect(() => {
        setValueInput(toNumber(chapter?.cube) || 0);
    }, [chapter]);

    useEffect(() => {
        if (contentId) {
            if (chapterId === 'createChapter' && !chapter?.deeplink)
                link(contentId, id).then(({ deeplink }) =>
                    setChapter({
                        deeplink,
                    })
                );
            getContentById(contentId)
                .then((res) => {
                    setContentData(res);
                })
                .catch((e) => {
                    console.log(e);
                });
        }
    }, [contentId, chapterId, chapter?.deeplink]);

    const charIds = useMemo(() => {
        return selectedCharsInContentState?.reduce((acc, obj) => {
            if (!obj.isShow) return [...acc];
            return [...acc, obj.id];
        }, []);
    }, [selectedCharsInContentState]);

    const oldVersionUserChoiceBlock = oldBlocks?.find(
        (item) => item.type === 'versionUserChoice' || item.type === LLM_VERSION_SETTING
    ) as BlockChatGptVersionUserChoice | BlockChatGptVersionSetting;

    const findPublicChapter = chapters?.find((item) => item.isPublicByContent);

    useEffect(() => {
        if (loadingChapters) return;
        const updateContentData = async () => {
            try {
                if (!findPublicChapter) {
                    await updateContent({
                        ...content,
                        viewOptions: content?.viewOptions?.filter((item) => item !== 'productionMode'),
                    });
                }
            } catch (e) {
                console.log(e);
            }
        };
        updateContentData().then();
    }, [findPublicChapter]);

    const createRoidBlocks = blocks?.filter((item) => FULL_FIELD_UROID.includes(item?.type))?.map((item) => item?.type);
    const condition = isEqual(createRoidBlocks?.sort(), FULL_FIELD_UROID?.sort());
    const checkHasImageBlock = blocks?.find((item) => IMAGE_TYPE_UROID.includes(item?.type));
    useEffect(() => {
        if (condition && checkHasImageBlock) {
            setIsFullFieldUroid(false);
        }
    }, [condition, checkHasImageBlock]);
    const mentoroids =
        chapter?.mentoroids?.filter(
            (item) => !content?.mentoroids?.find((c) => c === item) && !item?.includes('uRoidTemp_')
        ) ??
        chapter?.actionCharacterIds ??
        [];

    const onSaveChapter = async (type?: string) => {
        setChapterError({});
        const _blocks = normalizeBlocks(blocks);
        const checkHasChatGPT = _blocks?.find((item) => PROMPT_TYPES.includes(item?.type));
        const isCreateChapter = chapter?.chapterType === 'createURoid';
        if (isCreateChapter) {
            if (!condition || !checkHasImageBlock) {
                setIsFullFieldUroid(true);
                toast.error('全てURoidのブロックを追加してください。', { autoClose: 3000 });
                return;
            }
        }
        const checkHasVer = _blocks.find(
            (block) =>
                block.type === 'versionUserChoice' ||
                block.type === LLM_VERSION_SETTING ||
                block.type === 'continuousChat'
        );
        setIsGetListDataStructure(!isGetListDataStructure);
        try {
            catchErrorWhenSaveChapter(chapter, _blocks, virtuosoRef, updateChapterError, collapse, setCollapse);
        } catch (e) {
            toast.error(e.message, { autoClose: 3000 });
            return;
        }
        const dataStructures: DataStructure[] = [
            {
                id: listDataStructure?.find((item) => item?.contentId === contentId)?.id || getId('storage_', 10),
                name: content?.title,
                items: dataStructureItems({ _blocks, contentStructItems }) as DataStructureItem[],
                contentId: contentId,
                folderId: selectedStructFolder?.id,
                userId: userInfo?.id,
                index:
                    listDataStructure?.find((item) => item?.contentId === contentId)?.index ||
                    listDataStructure?.length ||
                    0,
            } satisfies DataStructure,
        ];

        try {
            setLoading(true);
            setHasVer(checkHasChatGPT && !checkHasVer);
            if (checkHasChatGPT && !checkHasVer) {
                updateChapterError({ checkHasChatGPT: 'バージョンを設定してください。' });
                setIsShowTabPanel(true);
                virtuosoRef.current.scrollToIndex({
                    index: 1,
                    align: 'start',
                    behavior: 'auto',
                });
                toast.error('バージョンを設定してください。', { autoClose: 3000 });
                return;
            }

            if (
                (!chapter?.thumbnail &&
                    chapter?.isPublicByContent &&
                    content?.viewOptions?.includes('productionMode')) ||
                (chapter?.chapterType === 'createURoid' && !chapter?.thumbnail)
            ) {
                if (!collapse) {
                    setCollapse(true);
                }
                setCheckThumb(true);
                updateChapterError({ thumb: 'サムネイルを設定してください。' });
                virtuosoRef.current.scrollToIndex({
                    // @ts-ignore
                    index: _blocks[0],
                    align: 'start',
                    behavior: 'auto',
                });
                toast.error('サムネイルを設定してください。', { autoClose: 3000 });
                return;
            }
            const storage = listDataStructure?.find((item) => item?.contentId === contentId);
            const newBlocks = await Promise.all(
                _blocks?.map(async (block) => {
                    const props = {
                        _blocks: _blocks,
                        block: block,
                        dataStructures: dataStructures,
                        storage: storage,
                        oldVersionUserChoiceBlock: oldVersionUserChoiceBlock,
                        contentId: contentId,
                        contentStructItems: contentStructItems,
                    };
                    return createAndUpdateDataStructureAtChapter(props);
                })
            );

            const versionBlock = blocks?.find(
                (item) => item.type === 'versionUserChoice' || item.type === LLM_VERSION_SETTING
            ) as BlockChatGptVersionUserChoice | BlockChatGptVersionSetting;
            const checkItemIsExist = dataStructureItems({
                _blocks: _blocks,
                contentStructItems: contentStructItems,
            })?.find((item) => item.id === versionBlock?.data?.dataStructureId);
            if (versionBlock && !versionBlock?.data.chatTitle && Boolean(checkItemIsExist)) {
                await deleteDataStructureItem(storage.id, versionBlock?.data?.dataStructureId);
            }
            const theSameData: Chapter = {
                ...chapter,
                contentId: contentId,
                isPublicByContent: chapter?.isPublicByContent,
                isAbleComment: chapter?.isAbleComment,
                isBanner: false,
                publishedDate: chapter?.publishedDate ? toDate(chapter.publishedDate) : null,
                blocks: customBlocks(newBlocks),
                actionCharacterIds: charIds,
                uRoidTemplateId: chapter?.uRoidTemplateId || '',
                chapterType: chapter?.chapterType || 'standard',
                viewOptions: chapter?.viewOptions || [STATUS.private],
                mentoroids: mentoroids,
                uRoidTemplateIds: chapter?.mentoroids.filter((item) => item?.includes('uRoidTemp_')) || [],
                embedData: chapter?.embedData,
                separateSettings: chapter?.separateSettings,
            };

            const data: Chapter = {
                ...theSameData,
                id,
                chapterIndex: chapterIndex(chapters),
                aiFee: chapter?.aiFee || AI_FEE.USER,
            };
            const updateData: Chapter = {
                ...theSameData,
                id: chapterId,
                chapterIndex: chapter?.chapterIndex,
                aiFee: chapter?.aiFee || AI_FEE.USER,
            };
            if (chapterId === 'createChapter') {
                await createDataChapter(data);
                id = genId({ size: 16 });
                toast.success('チャプターを作成しました', { autoClose: 3000 });
                if (type === 'preview') {
                    openNewTab(ROIDEMIA_URL + `/sample/kuden/?content_id=${contentId}&chapter_id=${chapterId}`);
                }
                setCheckIsCreate(false);
            } else {
                try {
                    const updatePromise = updateDataChapter(updateData);
                    let url: string;
                    if (type === 'preview') {
                        url = ROIDEMIA_URL + `/sample/kuden/?content_id=${contentId}&chapter_id=${chapterId}`;
                    }

                    await Promise.all([updatePromise, url ? openNewTab(url) : null]);
                    toast.success('チャプターを更新しました', { autoClose: 3000 });
                } catch (error) {
                    console.error('Error updating chapter data: ', error);
                    toast.error('チャプターの更新に失敗しました', { autoClose: 3000 });
                }
            }
            setLastSaved({ ...lastSaved, [chapterId]: Date.now() });
        } catch (e) {
            console.log(e);
            toast.error('保存に失敗しました' + (e?.response?.data?.message || e.message), { autoClose: 3000 });
        } finally {
            setLoading(false);
            const idInValid = getIdInValidVideo(blocks);
            scrollToErrVideoBlock(idInValid);
        }
    };

    const scrollToErrVideoBlock = (idInvalid) => {
        const element = document.getElementById(idInvalid);
        element?.focus();
        element?.blur();
        element?.scrollIntoView({ behavior: 'smooth' });
    };

    const setSaveButtonProps = useSetAtom(saveButtonPropsAtom);
    useEffect(() => {
        window['isDirtyChapter'] = isDirtyChapter;
        setSaveButtonProps({
            isDirty: isDirtyChapter,
            loading: loading,
            onSave: onSaveChapter,
            blocks,
            chapter,
        });
    }, [isDirtyChapter, loading, onSaveChapter, blocks, chapter]);

    const setStuffAfterSwitchChapter = () => {
        setIsShowDialog(false);
        setIsSwitch('');
        setPathName('');
        window['isDirtyChapter'] = false;
    };

    function switchChapter(type: string) {
        changeChapter({
            type,
            listOnlyChapter,
            chapterId,
            contentId,
            subFolderId,
            setStuffAfterSwitchChapter,
            router,
        });
    }

    useEffect(() => {
        if (!blocks?.length) return;
        setCharsInContent(selectedCharsInContent, blocks, setBlocks);
    }, [selectedCharsInContent]);

    const onChangeCollapse = () => {
        setCollapse(!collapse);
    };
    const onChangePage = () => {
        if (isSwitch !== '') {
            setIsShowDialog(false);
            return switchChapter(isSwitch);
        } else
            router.push(`${pathName !== '' ? pathName : `/contents/${contentId}`}`).then((e) => {
                setIsShowDialog(false);
                setIsSwitch('');
                setPathName('');
                window['isDirtyChapter'] = false;
            });
    };
    const onChangeCanComment = () => {
        setChapter({ isAbleComment: !chapter.isAbleComment });
    };
    const onAddBlock = (type: string, url = '', selectedTextSetting = null) => {
        const Props = {
            type: type,
            url: url,
            selectedTextSetting: selectedTextSetting,
            blocks: blocks,
            blockIndex: null,
            setDummyAdd: () => {},
            setBlocks: setBlocks,
            actionCharacter: [],
            mapDataToAddIndex: mapDataToAddIndex(blocks),
            addNewBlocks: null,
            setAddNewBlocks: null,
        };
        handleAddBlock(Props);
    };

    const handleChangeChapterType = (value: string) => {
        if (value === 'createURoid' || chapter?.chapterType === 'createURoid') {
            if (chapter?.mentoroids?.find((m) => m?.includes('uRoidTemp_'))) {
                toast.error('Uroidはロイド作成のチャプターでは使用できません。');
                return;
            }
            onAddBlock('createURoid');
        }
        if (
            value === 'createURoid' &&
            blocks?.find((block) => FULL_FIELD_UROID.concat(IMAGE_TYPE_UROID).includes(block.type))
        ) {
            onAddBlock('');
        }
        setChapter({ chapterType: value });
    };

    return (
        <div>
            <div className="relative flex justify-center w-full text-xl font-bold text-black bg-blue-300 shadow-[0_1px_2px_0_gray]">
                <CollapseTitle chapter={chapter} setChapter={setChapter} />
                <div className={'absolute right-3 translate-y-1/3 '}>
                    <IconButton onClick={onChangeCollapse} className={''}>
                        {collapse ? <KeyboardArrowUpIcon /> : <KeyboardArrowUpIcon className={'rotate-180'} />}
                    </IconButton>
                </div>
            </div>

            <div className={` ${collapse ? 'py-4' : 'h-0'} bg-blue-100 px-2 flex justify-between duration-300`}>
                {collapse && (
                    <div className="flex justify-between w-full gap-2 duration-500">
                        <div className="flex-1">
                            <ChapterTitleComp
                                checkThumb={checkThumb}
                                contentData={contentData}
                                chapterId={chapterId}
                                chapter={chapter}
                                setChapter={setChapter}
                                chapters={chapters}
                                isDirtyChapter={isDirtyChapter}
                                setIsShowDialog={setIsShowDialog}
                                setIsSwitch={setIsSwitch}
                                loadingImg={loadingImg}
                                setLoadingImg={setLoadingImg}
                                switchChapter={switchChapter}
                                handleChangeChapterType={handleChangeChapterType}
                                oldChapter={oldChapter}
                                compareBlocks={compareBlocks}
                            />
                        </div>

                        <div className={'flex-1 flex flex-col'}>
                            <MRoidAndUroidComp
                                selectedCharacters={selectedCharsInContentState}
                                content={content}
                                chapterId={chapterId}
                                blocks={blocks}
                                setBlocks={setBlocks}
                                setSelectedCharacters={setSelectedCharacterContentState}
                                characters={characters}
                                chapter={chapter}
                                setChapter={setChapter}
                            />
                            <div className={'flex justify-between'}>
                                <div className={'flex gap-5 mt-5 items-center text-xs'}>
                                    <span>このシナリオのコメント機能</span>
                                    {chapter && (
                                        <CustomizedSwitch
                                            onChange={onChangeCanComment}
                                            checked={chapter && chapter?.isAbleComment}
                                        />
                                    )}
                                </div>
                                {/*<SettingCubeComp chapter={chapter} onClick={() => setOpenInput(true)}/>*/}
                            </div>
                            <CollapseSeparateSetting
                                chapter={chapter}
                                setChapter={setChapter}
                                user_id={userInfo?.id}
                                oldChapter={oldChapter}
                            />
                            {/*<DataStructureChapter setChapter={setChapter} chapter={chapter}></DataStructureChapter>*/}
                        </div>

                        <div className="flex-1">
                            <EmbedComp
                                onSave={(type) => onSaveChapter(type)}
                                isChapter={true}
                                chapterGenId={id}
                                contentId={contentId}
                                data={chapter}
                                setData={setChapter}
                                embedLink={embedLink}
                            />
                        </div>

                        <div className="flex-1">
                            <DeepLink
                                chapterLink={chapterLink}
                                chapterId={chapterId}
                                link={chapter?.deeplink}
                                showQRCode={showQRCode}
                                setShowQRCode={setShowQRCode}
                                chapter={chapter}
                                setChapter={setChapter}
                            />
                        </div>
                    </div>
                )}
            </div>

            {
                <CubeInputComp
                    openInput={openInput}
                    setOpenInput={setOpenInput}
                    setValueInput={setValueInput}
                    valueInput={valueInput}
                    chapter={chapter}
                    setChapter={setChapter}
                />
            }
            {isShowDialog && (
                <PageTransferConfirmationDialog
                    open={isShowDialog}
                    setOpen={setIsShowDialog}
                    onClickTextButton={onChangePage}
                    onClickContainedButton={() => {
                        if (pathName !== '') router.push(`/contents/${contentId}/${chapterId}`);
                        setPathName('');
                        setIsSwitch('');
                        setIsShowDialog(false);
                        window['isDirtyChapter'] = false;
                    }}
                    title={'保存せずにページを移動しようとしています。'}
                    content={'このままページを移動すると変更内容が保存されません。'}
                    titleTextButton={'移動する'}
                    titleContainedButton={'ページに戻る'}
                />
            )}
        </div>
    );
}

export default HeaderScenario;
