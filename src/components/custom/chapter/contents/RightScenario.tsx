import React, { MutableRefObject, useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabPanel from '@mui/lab/TabPanel';
import Button from '@mui/material/Button';
import 'slick-carousel/slick/slick.scss';
import 'slick-carousel/slick/slick-theme.css';
import { useAtom, useAtomValue } from 'jotai';
import { blocksAtom } from '@src/store/atom/blocks.atom';
import DialogCustom from '@src/components/custom/chapter/DialogCustom';
import { cloneDeep, sortBy } from 'lodash';
import { getId } from '@src/common/getId';
import TextTabContent from '@src/components/custom/chapter/tabPanel/TextTabContent';
import ImageTabContent from '@src/components/custom/chapter/tabPanel/ImageTabContent';
import SlideShowDialog from '@src/components/custom/chapter/tabPanel/SlideShowDialog';
import SlideActionDialog from '@src/components/custom/chapter/tabPanel/SlideActionDialog';
import { IconButton, Tabs } from '@mui/material';
import { CREATE_TEXT } from '@src/auth/urls';
import axios from 'axios';
import useTextList from '@src/hooks/useTextList';
import Loading from '@src/components/custom/Loading';
import { toast } from 'react-toastify';
import { useTextListAtom } from '@src/store/atom/textList.atom';
import { handleUploadFile } from '@src/common/uploadImage/handleUploadFile';
import { BaseDeleteModal } from '@src/components/base';
import LinearProgress from '@mui/material/LinearProgress';
import SlideThumbDialog from '@src/components/custom/chapter/tabPanel/SlideThumbDialog';
import { useGetEnecolorRankTextSettings } from '@src/hooks/useGetEnecolorRankTextSettings';
import { useGetEnecolorRankImgSettings } from '@src/hooks/useGetEnecolorRankImgSettings';
import { selectedImageFolderAtom } from '@src/store/atom/selectedFolder.atom';
import { handleAddBlock } from '@src/components/custom/chapter/contents/common/handleAddBlock';
import EnecolorTabContent from '@src/components/custom/chapter/tabPanel/EnecolorTabContent';
import SlideTab from '@src/components/custom/chapter/tabPanel/SlideTab';
import AddDbTextModal from '@src/components/custom/chapter/AddDbTextModal';
import { useScrollToBottomPage } from '@src/hooks/useScrollToBottomPage';
import SlideThumbRangeDialog from '../tabPanel/SlideThumbRangeDialog';
import { mapDataToAddIndex } from '@src/common/mapDataToAddIndex';
import { selectedCharacterInContentAtom } from '@src/store/atom/selectedCharacterInContent.atom';
import { ButtonScrollTop } from '@src/components/custom/chapter/contents/component/ButtonScrollTop';
import { CharacterBlock, TextList } from '@src/types/types';
import {
    BACKGROUND,
    EXIT_IMAGE,
    MULTI_TURN_PROMPT,
    SINGLE_TURN_PROMPT,
    PROMPT_TYPES,
    SINGLE_TURN_AI_PROMPT,
    START_IMAGE,
    VIDEO,
    VIMEO,
    YOUTUBE,
    CHATMODE,
    CHARACTER_MODE,
    PRELOADING,
    SYSTEM_PROMPT,
    LLM_VERSION_SETTING,
} from '@src/configs/constants';
import {
    Block,
    BlockEneColorRankImg,
    BlockEnecolorRankText,
    BlockInputEnecolorImage,
    BlockInputEnecolorText,
    BlockText,
    DataSlide,
    DataText,
    SaveSetting,
} from '@src/types/block';
import { hasVersionAtom } from '@src/store/atom/hasVersion.atom';
import { KeyboardDoubleArrowLeft, KeyboardDoubleArrowRight } from '@mui/icons-material';
import { isShowTabPanelAtom } from '@src/store/atom/isShowTabPanel';
import { topLeftMenuOpen } from '@src/store/atom/useTopLeftMenuOpen';
import { disableChatGPTVersion } from '@src/common/checkDisableGPTVersion';
import LLMModalSetting from './component/LLMModalSetting';
import classNames from 'classnames';
import SpreadsheetModal from '../tabPanel/SpreadsheetModal';
import CreateSlideModal from '@src/components/Resources/Modals/CreateSlideModal';
import SlideApi from '@src/common/commonApis/slideApi';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';
import LookIcon from '@src/components/Icons/LookIcon';
import { preLoadingAtom } from '@src/store/atom/preLoading.atom';
import { NAV_SIDE_BAR_RIGHT } from '@src/constants/sidebar';
import { TAB_COLUMNS } from '@src/constants/chapter';
import MediaApi from '@src/common/commonApis/MediaApi';

type props = {
    fixed?: boolean;
    blockIndex?: number;
    isShowModal?: boolean;
    addNewBlocks?: Block[];
    setAddNewBlocks?: React.Dispatch<React.SetStateAction<Block[]>>;
    virtuosoRef?: MutableRefObject<any>;
    checkTimeTrigger?: boolean;
    disableGPTVersion?: boolean;
};

export const OptionLabel = ({ title, arrow, className }: { title: string; arrow?: boolean; className?: string }) => (
    <div
        className={`bg-white rounded-md w-16 py-[1px] flex justify-center items-center text-[7px] text-black relative normal-case ${className}`}
    >
        {title}
        {arrow && <div className="absolute bottom-[-2px] left-[50%] translate-x-[-50%] w-1 h-1 bg-white rotate-45" />}
    </div>
);

function RightScenario({
    fixed,
    blockIndex,
    isShowModal = false,
    addNewBlocks,
    setAddNewBlocks,
    virtuosoRef,
    checkTimeTrigger = false,
    disableGPTVersion = false,
}: props) {
    const [blocks, setBlocks] = useAtom(blocksAtom);
    const [openShowDialog, setOpenShowDialog] = useState(false);
    const [openThumbDialog, setOpenThumbDialog] = useState(false);
    const [openThumbRangeDialog, setOpenThumbRangeDialog] = useState(false);
    const [openActionDialog, setOpenActionDialog] = useState(false);
    const [isShowSearch, setIsShowSearch] = useState(true);
    const [searchValue, setSearchValue] = useState('');
    const [value, setValue] = React.useState('1');
    const selectedCharsInContent = useAtomValue(selectedCharacterInContentAtom);
    const [category, setCategory] = useState('');
    const [message, setMessage] = useState('');
    const { textList, loading } = useTextList();
    const [, setTextList] = useTextListAtom();
    const [openModal, setOpenModal] = useState(false);
    const [imagesData, setImagesData] = useState<any>([]);
    const defaultDel = { id: '', title: '' };
    const [isLoading, setIsLoading] = useState(false);
    const [isModalAdd, setIsModalAdd] = useState(false);
    const [idDelete, setIdDelete] = useState(defaultDel);
    const [dataSlides, setDataSlides] = useState<DataSlide[]>([]);
    const [selectedEneColorRankImgSetting, setSelectedEneColorRankImgSetting] = useState<SaveSetting>(null);
    const [selectedEneColorRankTextSetting, setSelectedEneColorRankTextSetting] = useState<SaveSetting>(null);
    const { eneColorRankTextSettings } = useGetEnecolorRankTextSettings();
    const { eneColorRankImgSettings } = useGetEnecolorRankImgSettings();
    const selectedImageFolder = useAtomValue(selectedImageFolderAtom);
    const [hasVer, setHasVer] = useAtom(hasVersionAtom);
    const [isShowTabPanel, setIsShowTabPanel] = useAtom(isShowTabPanelAtom);
    const [openTopLeftMenu] = useAtom(topLeftMenuOpen);
    const [countPreLoading, setCountPreLoading] = useAtom(preLoadingAtom);
    const [isOpenChatSettingModal, setIsOpenChatSettingModal] = useState(false);

    useEffect(() => {
        const checkHasChatGPT = blocks?.find((item) => PROMPT_TYPES.includes(item.type));
        const countExistPreLoading = blocks?.filter((block) => block?.type === PRELOADING).length;
        const checkHasVer = blocks?.find(
            (block) =>
                block.type === 'versionUserChoice' ||
                block.type === LLM_VERSION_SETTING ||
                block.type === 'continuousChat'
        );
        if ((checkHasVer && checkHasChatGPT) || (!checkHasVer && !checkHasChatGPT)) setHasVer(false);
        if (checkHasChatGPT && !checkHasVer) setHasVer(false);
        if (countExistPreLoading) {
            setCountPreLoading(countExistPreLoading);
        }
        return () => {
            setHasVer(false);
        };
    }, [blocks]);

    useEffect(() => {
        if (hasVer) setValue('10');
    }, [hasVer]);

    const rows: TextList[] = textList?.map((item: TextList, index: number) => {
        return {
            id: item.id,
            category: item.category,
            comment: item.comment,
            japanese: item.japanese,
            createdAt: item.createdAt,
        } satisfies TextList;
    });

    const nearestControlBlockChars = (currentIndex: number, blocks: Block[]): CharacterBlock[] => {
        if (blockIndex === 0) {
            return characterDefaultIsVoice(blocks[0]?.characters);
        }

        let characters: CharacterBlock[];
        for (let i = currentIndex; i >= 0; i--) {
            if (blocks[i].type === 'control' && blocks[i]?.characters?.length > 0) {
                characters = [...blocks[i]?.characters];
                characters?.forEach((c) => {
                    selectedCharsInContent?.forEach((s) => {
                        if (s.id === c.id) {
                            c.motionId = s.defaultMotion ?? '';
                            c.voiceId = s.defaultVoice ?? '';
                        }
                    });
                });
                break;
            }
        }
        return characterDefaultIsVoice(characters);
    };

    function characterDefaultIsVoice(characters: CharacterBlock[]): CharacterBlock[] {
        if (!characters) return null;
        const _characters = cloneDeep(characters);
        const indexShowChar = _characters.findIndex((c) => c.isShow);
        _characters.forEach((c) => {
            c.isAction = false;
            c.isVoice = false;
        });

        //set isVoice true for first showChar
        indexShowChar >= 0 &&
            (_characters[indexShowChar] = {
                ..._characters[indexShowChar],
                isAction: true,
                isVoice: true,
            });
        return _characters;
    }

    const renderSearch = () => {
        let newData = rows;
        if (searchValue !== '') {
            newData = rows?.filter((i: any) => {
                return i.comment.includes(searchValue);
            });
        }
        return newData;
    };

    const blockTexts: BlockText[] = renderSearch()?.map((item) => {
        return {
            characters: nearestControlBlockChars(blocks?.length - 1, blocks) || [],
            type: 'text',
            id: getId('block_', 10),
            isShowLog: false,
            audioName: '',
            previewAudioUrl: '',
            audioUrl: '',
            imageUrl: '',
            isDeleted: false,
            data: {
                output_type: 'text',
                groupsText: [],
                groupsStruct: [],
                message: {
                    english: '',
                    japanese: item.comment,
                    japaneseMp3: '',
                },
            } satisfies DataText,
        } satisfies BlockText;
    });

    const { setDummyAdd } = useScrollToBottomPage({ virtuosoRef });

    const handleAddAction = (row: TextList) => {
        const blockText: BlockText = {
            id: getId('block_', 10),
            type: 'text',
            characters:
                nearestControlBlockChars(blocks?.length - 1, blocks)?.map((c: CharacterBlock, index: number) => {
                    return {
                        ...c,
                        isVoice: index === 0,
                    };
                }) || [],
            isShowLog: false,
            isDeleted: false,
            imageUrl: '',
            audioUrl: '',
            previewAudioUrl: '',
            audioName: '',
            data: {
                output_type: 'text',
                groupsText: [],
                groupsStruct: [],
                message: {
                    english: '',
                    japanese: row.comment,
                    japaneseMp3: '',
                },
            } satisfies DataText,
        };
        if (blockIndex == undefined) {
            setDummyAdd((prev) => prev + 1);
            setBlocks([...blocks, blockText]);
        } else {
            setAddNewBlocks([...addNewBlocks, blockText]);
        }
    };
    const isFirstShowChar = nearestControlBlockChars(blocks?.length - 1, blocks)?.find((c) => c.isShow);
    const addedControlBlockChars = nearestControlBlockChars(blocks?.length - 1, blocks)?.map((c, index) => {
        return {
            ...c,
            isVoice: false,
            isAction: isFirstShowChar?.id === c.id,
        };
    });

    const onAddBlock = (
        type: string,
        url = '',
        selectedTextSetting = null,
        blockInputEnecolor: BlockInputEnecolorText | BlockInputEnecolorImage = null,
        blockEnecolor: BlockEnecolorRankText | BlockEneColorRankImg = null,
        extendedBlockType: string = '',
        initData?: any
    ) => {
        const props = {
            type: type,
            url: url,
            selectedTextSetting: selectedTextSetting,
            blocks: blocks,
            blockIndex: blockIndex,
            setDummyAdd: setDummyAdd,
            setBlocks: setBlocks,
            actionCharacter:
                type === 'control'
                    ? addedControlBlockChars || []
                    : nearestControlBlockChars(blocks?.length - 1, blocks) || [],
            mapDataToAddIndex: mapDataToAddIndex(blocks),
            selectedEneColorRankImgSetting: selectedEneColorRankImgSetting,
            setSelectedEneColorRankImgSetting: setSelectedEneColorRankImgSetting,
            setSelectedEneColorRankTextSetting: setSelectedEneColorRankTextSetting,
            selectedEneColorRankTextSetting: selectedEneColorRankTextSetting,
            blockTexts: blockTexts,
            addNewBlocks: addNewBlocks,
            setAddNewBlocks: setAddNewBlocks,
            checkTimeTrigger: checkTimeTrigger,
            blockInputEnecolor: blockInputEnecolor,
            blockEnecolor: blockEnecolor,
            extendedBlockType,
            initData,
        };

        handleAddBlock(props);
    };

    const studio = useAppSelector((state) => state.studioReducer.studio);

    /**
     * look is plan free, plus
     */
    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan);
    }, [studio]);

    /**
     * look is plan free
     */
    const isLookedV2 = useMemo(() => {
        return [PLAN_TYPES.FREE].includes(studio?.plan);
    }, [studio]);

    const handleShowSearch = (e: string) => {
        if (e === 'テキスト') setIsShowSearch(true);
        else setIsShowSearch(false);
    };

    const handleChangeTab = (event: React.SyntheticEvent, newValue: string) => {
        setValue(newValue);
    };

    const handleChangeImage = async (e) => {
        if (e.target.files.length === 1) {
            const file = e.target.files[0];
            const url = await handleUploadFile(file, 'templates');
            if (!url) return;
            await MediaApi.uploadImage({
                url,
                folderId: selectedImageFolder.id,
            });
            return;
        }
        let imgData = [];
        for (let i = 0; i < e.target.files.length; i++) {
            const file = e.target.files[i];
            imgData.push({ url: URL?.createObjectURL(file), file: file });
        }
        setImagesData([...imgData]);
    };

    const handleAddText = () => {
        setOpenModal(true);
    };
    const handleSubmitAdd = async () => {
        if (!category) return toast.error('カテゴリーを入力してください。');
        if (!message) return toast.error('テキストを入力してください。');
        const data: TextList = {
            category: category,
            comment: message,
            english: 'test',
            japanese: message,
            index: 0,
            isDeleted: false,
        };
        try {
            await axios.post(CREATE_TEXT, data);
        } catch (e) {
            console.log(e);
        } finally {
            setTextList([data, ...textList]);
            setOpenModal(false);
            setCategory('');
            setMessage('');
        }
    };

    const getListSlides = async () => {
        if (isLookedV2) return;
        setIsLoading(true);
        try {
            let data = await SlideApi.getAll();
            let dataSort = sortBy(data.slides, function (dateObj) {
                return new Date(dateObj.createdAt);
            });
            let linkApiCall = [];
            dataSort?.map((val, index) => {
                linkApiCall.push(SlideApi.getThumbByPresentationId(val.presentationId));
            });
            Promise.all(linkApiCall)
                .then((dataApi) => {
                    setDataSlides(mrArr(dataApi, dataSort));
                })
                .finally(() => setIsLoading(false));
        } catch (err) {
            setIsLoading(false);
            console.log(err);
        }
    };

    const mrArr = (arr2, arr1) => {
        return arr1
            ?.map((item) => {
                const match = arr2?.find((obj) => obj.presentationId === item.presentationId);
                if (match) {
                    return { ...item, ...match };
                }
                return item;
            })
            .concat(arr2?.filter((obj) => !arr1?.find((item) => item.presentationId === obj.presentationId)));
    };

    const handleDeleteSlide = async () => {
        try {
            await SlideApi.remove(idDelete?.id);
            await getListSlides();
            setIdDelete(defaultDel);
            toast.success('削除しました', { autoClose: 3000 });
        } catch (err) {
            toast.error('削除に失敗しました', { autoClose: 3000 });
        }
    };
    useEffect(() => {
        if (value === '9') {
            getListSlides().then();
        }
    }, [value]);

    const disableSettingVersion = () => {
        if (!blocks) return;
        return Boolean(
            blocks?.find(
                (block) =>
                    block.type === 'versionUserChoice' ||
                    block.type === LLM_VERSION_SETTING ||
                    block.type === 'continuousChat'
            )
        );
    };

    const handleShowTabPanel = () => {
        setIsShowTabPanel(!isShowTabPanel);
    };

    const handleAddBlockVoiceAI = (type: string) => {
        switch (type) {
            case MULTI_TURN_PROMPT: {
                onAddBlock(MULTI_TURN_PROMPT);
                break;
            }

            case SINGLE_TURN_PROMPT: {
                onAddBlock(SINGLE_TURN_PROMPT);
                break;
            }

            case SINGLE_TURN_AI_PROMPT: {
                onAddBlock(SINGLE_TURN_AI_PROMPT);
                break;
            }

            case SYSTEM_PROMPT: {
                onAddBlock(SYSTEM_PROMPT);
                break;
            }
        }
    };

    const [extendedType, setExtendedType] = useState<string>('');

    const handleClickAddBlockVoiceAI = (type: string) => {
        if (disableChatGPTVersion(blocks)) {
            // handle add block
            handleAddBlockVoiceAI(type);
        } else {
            // handle open modal to select version
            setIsOpenChatSettingModal(true);
            setExtendedType(type);
        }
    };

    return (
        <div
            className={classNames(
                `bg-white h-full min-h-[75vh] ${isShowModal ? `w-full` : `max-w-[380px]`} ${fixed ? `fixed top-[74px] right-0 bottom-0 ${isShowTabPanel ? 'w-[380px]' : 'w-[140px]'} ${isShowTabPanel && !openTopLeftMenu && 'w-[23.5%]'}` : ''}`
            )}
        >
            {fixed && <ButtonScrollTop virtuosoRef={virtuosoRef} />}
            <SpreadsheetModal actionCharacter={nearestControlBlockChars(blocks?.length - 1, blocks) || []} />
            <LLMModalSetting
                onAddBlock={onAddBlock}
                isOpen={isOpenChatSettingModal}
                onClose={() => setIsOpenChatSettingModal(false)}
                extendedBlockType={extendedType}
            />

            <Box
                sx={{ typography: 'body1', backgroundColor: 'white' }}
                className={'flex flex-row-reverse  items-start py-1'}
            >
                <TabContext value={value}>
                    <Box
                        sx={{ borderBottom: 1, borderColor: 'divider' }}
                        className={classNames(
                            `text-start border-solid border-0 border-l border-l-[#D9D9D9] px-3 shadow-md`
                        )}
                    >
                        <Tabs
                            value={value}
                            onChange={handleChangeTab}
                            variant="scrollable"
                            scrollButtons={false}
                            aria-label="scrollable auto tabs example"
                            orientation={'vertical'}
                            className={`${blockIndex || blockIndex === 0 ? 'h-[75vh]' : 'h-[95vh] pb-8'}`}
                        >
                            {NAV_SIDE_BAR_RIGHT?.map((item, index) => {
                                return (
                                    <Tab
                                        icon={<item.icon />}
                                        label={
                                            <span className="text-xs">
                                                {item.label}
                                                {item.locks.includes(studio?.plan) && (
                                                    <LookIcon className="w-3 h-3 ml-1" />
                                                )}
                                            </span>
                                        }
                                        key={index}
                                        value={item.value}
                                        onClick={() =>
                                            !item.locks.includes(studio?.plan) && handleShowSearch(item.label)
                                        }
                                        sx={{
                                            borderBottom: `${(item.label === 'スライド' || item.label === '解析モデル') && '1px solid #D9D9D9'}`,
                                        }}
                                        className={classNames('w-full p-0 py-[5px]', {
                                            disable: item.locks.includes(studio?.plan),
                                        })}
                                    />
                                );
                            })}
                        </Tabs>
                    </Box>
                    {!isShowModal && !isShowTabPanel && (
                        <IconButton onClick={handleShowTabPanel} sx={{ padding: '0px' }}>
                            {isShowTabPanel ? <KeyboardDoubleArrowRight /> : <KeyboardDoubleArrowLeft />}
                        </IconButton>
                    )}
                    <div
                        className={`w-full relative ${isShowTabPanel && 'flex'} ${!isShowModal && isShowTabPanel && 'flex'} ${!isShowTabPanel && !isShowModal && 'hidden'} ${isShowModal && 'flex'} items-center justify-center`}
                    >
                        {!isShowModal && (
                            <IconButton
                                onClick={handleShowTabPanel}
                                sx={{ padding: '0px' }}
                                className={` ${isShowTabPanel ? 'right-0 absolute top-0' : ''}`}
                            >
                                {isShowTabPanel ? <KeyboardDoubleArrowRight /> : <KeyboardDoubleArrowLeft />}
                            </IconButton>
                        )}
                        <TabPanel value="1" className={'w-full'}>
                            {loading ? (
                                <Loading />
                            ) : (
                                <TextTabContent
                                    isShowModal={isShowModal}
                                    onAddBlock={onAddBlock}
                                    handleAddAction={handleAddAction}
                                    handleAddText={handleAddText}
                                    columns={TAB_COLUMNS}
                                    // rows={renderSearch()}
                                    rows={[]}
                                    setBlocks={setBlocks}
                                    actionCharacter={nearestControlBlockChars(blocks?.length - 1, blocks) || []}
                                    blocks={blocks}
                                />
                            )}
                        </TabPanel>
                        <TabPanel value="2" className={'w-full'}>
                            <EnecolorTabContent
                                isShowModal={isShowModal}
                                openTopLeftMenu={openTopLeftMenu}
                                selectedEneColorRankTextSetting={selectedEneColorRankTextSetting}
                                eneColorRankTextSettings={eneColorRankTextSettings}
                                setSelectedEneColorRankTextSetting={setSelectedEneColorRankTextSetting}
                                onAddBlock={onAddBlock}
                                selectedEneColorRankImgSetting={selectedEneColorRankImgSetting}
                                eneColorRankImgSettings={eneColorRankImgSettings}
                                setSelectedEneColorRankImgSetting={setSelectedEneColorRankImgSetting}
                            />
                        </TabPanel>

                        <TabPanel value="4" className={'pt-10 w-full'}>
                            {isLoading || (imagesData === null && !isLoading) ? (
                                <LinearProgress />
                            ) : (
                                <ImageTabContent
                                    isShowModal={isShowModal}
                                    imagesData={imagesData}
                                    setImagesData={setImagesData}
                                    handleChangeImage={handleChangeImage}
                                    onAddBlock={onAddBlock}
                                />
                            )}
                        </TabPanel>

                        <TabPanel value="5" className={'pt-10 w-full'}>
                            <div className={'flex flex-col gap-2'}>
                                <Button variant="outlined" size="large" onClick={() => onAddBlock(YOUTUBE)}>
                                    YOUTUBE
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    endIcon={isLookedV2 && <LookIcon className="w-4 h-4" />}
                                    className={classNames('', {
                                        disable: isLookedV2,
                                    })}
                                    onClick={() => !isLookedV2 && onAddBlock(VIMEO)}
                                >
                                    VIMEO
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    endIcon={isLookedV2 && <LookIcon className="w-4 h-4" />}
                                    className={classNames('', {
                                        disable: isLookedV2,
                                    })}
                                    onClick={() => !isLookedV2 && onAddBlock(VIDEO)}
                                >
                                    VIDEO
                                </Button>
                            </div>
                        </TabPanel>

                        <TabPanel value="6" className={'pt-10 w-full'}>
                            <div className={'flex flex-col gap-2'}>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    endIcon={isLookedV2 && <LookIcon className="w-4 h-4" />}
                                    className={classNames('', {
                                        disable: isLookedV2,
                                    })}
                                    onClick={() => !isLookedV2 && onAddBlock('textInput')}
                                >
                                    文字入力を追加
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    endIcon={isLookedV2 && <LookIcon className="w-4 h-4" />}
                                    className={classNames('', {
                                        disable: isLookedV2,
                                    })}
                                    onClick={() => !isLookedV2 && onAddBlock('numberInput')}
                                >
                                    数値入力を追加
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    endIcon={isLookedV2 && <LookIcon className="w-4 h-4" />}
                                    className={classNames('', {
                                        disable: isLookedV2,
                                    })}
                                    onClick={() => !isLookedV2 && onAddBlock('choice')}
                                >
                                    選択肢を追加
                                </Button>
                            </div>
                        </TabPanel>

                        <TabPanel value="11" className={'pt-10 w-full'}>
                            <div className={'flex flex-col gap-2'}>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                                    className={classNames('', {
                                        disable: isLooked,
                                    })}
                                    onClick={() => !isLooked && onAddBlock('popup')}
                                >
                                    ポップアップ設定
                                </Button>
                                <Button variant="outlined" size="large" onClick={() => onAddBlock('delay')}>
                                    時間待ちを追加
                                </Button>
                                <Button variant="outlined" size="large" onClick={() => onAddBlock('timer')}>
                                    タイマー
                                </Button>
                                <Button variant="outlined" size="large" onClick={() => onAddBlock('time_trigger')}>
                                    タイマートリガー
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                                    className={classNames('', {
                                        disable: isLooked,
                                    })}
                                    onClick={() => !isLooked && onAddBlock('record')}
                                >
                                    レコード
                                </Button>
                            </div>
                        </TabPanel>

                        <TabPanel value="7" className={'pt-10 w-full'}>
                            <div className={'flex flex-col gap-2'}>
                                <Button variant="outlined" size="large" onClick={() => onAddBlock('control')}>
                                    登場ブロック
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    endIcon={
                                        [PLAN_TYPES.FREE].includes(studio?.plan) && <LookIcon className="w-4 h-4" />
                                    }
                                    className={classNames('', {
                                        disable: [PLAN_TYPES.FREE].includes(studio?.plan),
                                    })}
                                    onClick={() => ![PLAN_TYPES.FREE].includes(studio?.plan) && onAddBlock(START_IMAGE)}
                                >
                                    画像モードの開始
                                </Button>
                                <Button variant="outlined" size="large" onClick={() => onAddBlock(EXIT_IMAGE)}>
                                    画像モードの終了
                                </Button>
                                <Button variant="outlined" size="large" onClick={() => onAddBlock(CHARACTER_MODE)}>
                                    キャラモード
                                </Button>
                                <Button variant="outlined" size="large" onClick={() => onAddBlock(CHATMODE)}>
                                    チャットモード
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    endIcon={
                                        [PLAN_TYPES.FREE].includes(studio?.plan) && <LookIcon className="w-4 h-4" />
                                    }
                                    className={classNames('', {
                                        disable: [PLAN_TYPES.FREE].includes(studio?.plan),
                                    })}
                                    onClick={() => ![PLAN_TYPES.FREE].includes(studio?.plan) && onAddBlock(BACKGROUND)}
                                >
                                    背景
                                </Button>
                            </div>
                        </TabPanel>

                        <TabPanel value="8" className={'pt-10 w-full'}>
                            <Button variant="contained" onClick={() => onAddBlock('motion')}>
                                メンタロイド操作を追加
                            </Button>
                        </TabPanel>

                        <TabPanel value="9" className={'p-0 mt-5'}>
                            {isLoading && !isLookedV2 && <LinearProgress />}
                            <SlideTab
                                isLoading={isLoading}
                                dataSlides={dataSlides}
                                setIdDelete={setIdDelete}
                                setIsModalAdd={setIsModalAdd}
                                setOpenActionDialog={setOpenActionDialog}
                                setOpenShowDialog={setOpenShowDialog}
                                setOpenThumbDialog={setOpenThumbDialog}
                                setOpenThumbRangeDialog={setOpenThumbRangeDialog}
                                isShowModal={isShowModal}
                                fixed={fixed}
                            />
                        </TabPanel>
                        <TabPanel value="10" className={'pt-10 w-full'}>
                            <div className={'flex flex-col gap-2'}>
                                <Button
                                    startIcon={
                                        <div className="flex items-start h-[30px]">
                                            <OptionLabel title="Prompt" arrow />
                                        </div>
                                    }
                                    className={'bg-[#74AA9C] text-[9px] 2xl:text-[14px]'}
                                    variant="contained"
                                    size="large"
                                    onClick={() => handleClickAddBlockVoiceAI(SYSTEM_PROMPT)}
                                >
                                    <div className={'flex flex-col w-full'}>x１回指示</div>
                                </Button>

                                <Button
                                    startIcon={
                                        <div className="flex flex-col gap-y-[2px]">
                                            <OptionLabel title="User" />
                                            <OptionLabel title="AI" arrow />
                                        </div>
                                    }
                                    className={'bg-[#74AA9C] text-[9px] 2xl:text-[14px]'}
                                    variant="contained"
                                    size="large"
                                    onClick={() => handleClickAddBlockVoiceAI(MULTI_TURN_PROMPT)}
                                >
                                    <div className={'flex flex-col w-full'}>x 連続対話</div>
                                </Button>

                                <Button
                                    startIcon={
                                        <div className="flex flex-col gap-y-[2px]">
                                            <OptionLabel title="User" />
                                            <OptionLabel title="AI" arrow />
                                        </div>
                                    }
                                    className={'bg-[#74AA9C] text-[9px] 2xl:text-[14px]'}
                                    variant="contained"
                                    size="large"
                                    onClick={() => handleClickAddBlockVoiceAI(SINGLE_TURN_PROMPT)}
                                >
                                    <div className={'flex-1 w-full justify-between'}>x１回対話</div>
                                </Button>

                                <Button
                                    startIcon={
                                        <div className="flex items-end h-[30px]">
                                            <OptionLabel title="AI" arrow />
                                        </div>
                                    }
                                    className={'bg-[#74AA9C] text-[9px] 2xl:text-[14px]'}
                                    variant="contained"
                                    size="large"
                                    onClick={() => handleClickAddBlockVoiceAI(SINGLE_TURN_AI_PROMPT)}
                                >
                                    <div className={'flex-1'}>x１回回答</div>
                                </Button>

                                <Button
                                    className={classNames(
                                        `bg-[#74AA9C] text-[9px] 2xl:text-[14px] disabled:!cursor-pointer`
                                    )}
                                    variant="contained"
                                    size="large"
                                    onClick={() => setIsOpenChatSettingModal(true)}
                                    disabled={disableChatGPTVersion(blocks) || disableGPTVersion}
                                >
                                    LLMの選択
                                </Button>
                            </div>
                        </TabPanel>
                    </div>
                </TabContext>
            </Box>

            {isModalAdd && (
                <CreateSlideModal isOpen={isModalAdd} onClose={() => setIsModalAdd(false)} onRefresh={getListSlides} />
            )}
            {idDelete && (
                <BaseDeleteModal
                    label={'スライドを削除しますか？'}
                    isOpen={Boolean(idDelete?.id)}
                    handleClose={() => setIdDelete(defaultDel)}
                    categoryName={idDelete?.title}
                    handleDelete={handleDeleteSlide}
                />
            )}
            {openShowDialog && (
                <DialogCustom open={openShowDialog} setOpen={setOpenShowDialog} title={'スライドショー'}>
                    <SlideShowDialog
                        blockIndex={blockIndex}
                        addNewBlocks={addNewBlocks}
                        setAddNewBlocks={setAddNewBlocks}
                        dataSlides={dataSlides}
                        setOpen={setOpenShowDialog}
                        setDummyAdd={setDummyAdd}
                    />
                </DialogCustom>
            )}
            {openActionDialog && (
                <DialogCustom open={openActionDialog} setOpen={setOpenActionDialog} title={'スライドアクション'}>
                    <SlideActionDialog
                        data={dataSlides}
                        setOpen={setOpenActionDialog}
                        setDummyAdd={setDummyAdd}
                        blockIndex={blockIndex}
                        addNewBlocks={addNewBlocks}
                        setAddNewBlocks={setAddNewBlocks}
                    />
                </DialogCustom>
            )}
            {openThumbDialog && (
                <DialogCustom open={openThumbDialog} setOpen={setOpenThumbDialog} title={'サムネイル'}>
                    <SlideThumbDialog
                        data={dataSlides}
                        setOpen={setOpenThumbDialog}
                        setDummyAdd={setDummyAdd}
                        addNewBlocks={addNewBlocks}
                        setAddNewBlocks={setAddNewBlocks}
                        blockIndex={blockIndex}
                    />
                </DialogCustom>
            )}
            {openThumbRangeDialog && (
                <DialogCustom open={openThumbRangeDialog} setOpen={setOpenThumbRangeDialog} title={'サムネイル'}>
                    <SlideThumbRangeDialog
                        data={dataSlides}
                        setOpen={setOpenThumbRangeDialog}
                        setDummyAdd={setDummyAdd}
                        blockIndex={blockIndex}
                        addNewBlocks={addNewBlocks}
                        setAddNewBlocks={setAddNewBlocks}
                    />
                </DialogCustom>
            )}
            {openModal && (
                <AddDbTextModal
                    openModal={openModal}
                    setOpenModal={setOpenModal}
                    handleSubmitAdd={handleSubmitAdd}
                    category={category}
                    message={message}
                    setCategory={setCategory}
                    setMessage={setMessage}
                />
            )}
        </div>
    );
}

export default RightScenario;
