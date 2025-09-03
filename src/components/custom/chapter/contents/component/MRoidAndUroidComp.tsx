import React, { useEffect, useMemo, useState } from 'react';
import CharacterSettingComponent from '@src/components/custom/chapter/CharacterSettingComponent';
import { Chapter, Character, CharacterBlock } from '@src/types/types';
import { Checkbox, FormControlLabel, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import Modal from '@src/components/custom/Modal';
import { Content } from '@src/types/content';
import { cloneDeep } from 'lodash';
import { selectCharLogic } from '@src/common/selectCharLogic';
import { AllBlockType } from '@src/types/block';
import { DEFAULT_POS } from '@src/configs/constants';
import validator from 'validator';
import equals = validator.equals;
import classNames from 'classnames';
import { PLAN_TYPES } from '@src/constants/plan';
import { useAppSelector } from '@src/redux/store';
import Image from 'next/image';
import { iconImg } from '@src/components/assets/image/icon';
// import { DEFAULT_ROID_NAME } from '@src/constants/roid';

type Props = {
    selectedCharacters: Character[];
    characters: Character[];
    chapter: Chapter;
    setChapter: React.Dispatch<React.SetStateAction<Chapter>>;
    content: Content;
    blocks: AllBlockType[];
    setBlocks: React.Dispatch<React.SetStateAction<any>>;
    setSelectedCharacters: React.Dispatch<React.SetStateAction<Character[]>>;
    chapterId: string;
};

function MRoidAndUroidComp({
    chapterId,
    blocks,
    setBlocks,
    setSelectedCharacters,
    selectedCharacters,
    characters,
    chapter,
    setChapter,
    content,
}: Props) {
    const [open, setOpen] = useState(false);
    const [allChars, setAllChars] = useState<Character[]>([]);
    const [draftChars, setDraftChars] = useState<Character[]>([]);
    const [draftSelectedChars, setDraftSelectedChars] = useState<Character[]>([]);
    const [openType, setOpenType] = useState<string>('');
    const jsonDraftChars = JSON.stringify(draftChars);
    const jsonAllChars = JSON.stringify(allChars);
    const [removeChar, setRemoveChar] = useState<string[]>([]);
    const [draftBlocks, setDraftBlocks] = useState<AllBlockType[]>([]);
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan);
    }, [studio]);

    useEffect(() => {
        setAllChars(
            characters?.map((item) => {
                return {
                    ...item,
                    isChecked: `${Boolean(chapterId !== 'createChapter')}`
                        ? chapter?.mentoroids?.includes(item?.id)
                        : content?.mentoroids?.includes(item?.id),
                };
            })
        );
    }, [characters, content?.mentoroids, chapter?.mentoroids, chapterId]);

    useEffect(() => {
        if (!chapter?.id) {
            setChapter({ ...chapter, mentoroids: selectedCharacters?.map((item) => item.id) });
        }
    }, [selectedCharacters]);

    const onSubmit = () => {
        const newChapter = { ...chapter };
        setChapter({ ...newChapter, mentoroids: allChars?.filter((item) => item.isChecked).map((item) => item.id) });
        const newChars = allChars?.filter((item) => item.isChecked);
        const selectedCharactersIds = selectedCharacters?.map((item) => item.id);
        const _selectedCharacters = [
            ...selectedCharacters,
            ...newChars?.filter((item) => !selectedCharactersIds.includes(item.id)),
        ];
        const contentChars = _selectedCharacters?.filter((item) => content?.mentoroids?.includes(item.id));
        const chapterChars = _selectedCharacters?.filter((item) => !content?.mentoroids?.includes(item.id));

        const updatedIsShow = chapterChars.map((item) => ({
            ...item,
            isShow: true,
            isAction: contentChars?.length > 0 ? false : true,
            isVoice: contentChars?.length > 0 ? false : true,
        }));

        const _newChars = contentChars.concat(updatedIsShow || []);
        setSelectedCharacters(_newChars);

        const _blocks = cloneDeep(blocks);
        const removedCharBlocks = draftBlocks?.filter((item) =>
            item?.characters?.find((item2) => removeChar.includes(item2.id) && item2?.isVoice)
        );

        const removedCharBlocksIds = removedCharBlocks?.map((item) => item.id);

        _blocks?.forEach((block) => {
            if (removedCharBlocksIds?.includes(block.id)) {
                block.characters[0].isVoice = true;
            }

            const _newChars = selectedCharacters?.map((s) => {
                const isAction = block?.characters?.find((item) => item.id === s.id)?.isAction || false;
                const isVoice = block?.characters?.find((item) => item.id === s.id)?.isVoice || false;

                return {
                    id: s.id,
                    avatar: s.avatar,
                    isAction: isAction,
                    isShow: true,
                    isVoice: block?.type === 'control' ? false : isVoice,
                    position: s.position || DEFAULT_POS,
                    voiceId: s.defaultVoice ?? '',
                    motionId: s.defaultMotion ?? '',
                    characterPrompt1: s.characterPrompt1 ?? '',
                    characterPrompt2: s.characterPrompt2 ?? '',
                    isChecked: !!s.isChecked,
                    isURoidTemplate: s.isURoidTemplate,
                };
            });

            block.characters = [..._newChars];

            const hasAction = block?.characters?.some((char) => char.isAction);
            const hasVoice = block?.characters?.some((char) => char.isVoice);

            if (!hasAction && !hasVoice) {
                block.characters[0].isAction = true;
                block.characters[0].isVoice = true;
            }

            block?.characters?.forEach((char) => {
                const findVoice = block?.characters.find((item) => item?.isVoice);
                if (!Boolean(findVoice)) {
                    block?.characters?.forEach((char) => {
                        char.isVoice = false;
                    });
                }
            });
        });

        setBlocks(_blocks);
        setOpen(false);
        setOpenType('');
        setRemoveChar([]);
    };

    useEffect(() => {
        if (allChars) {
            const newChapter = { ...chapter };
            setChapter({
                ...newChapter,
                mentoroids: allChars?.filter((item) => item.isChecked).map((item) => item.id),
            });
            const newChars = allChars?.filter((item) => item.isChecked) || [];

            const selectedCharactersIds = selectedCharacters?.map((item) => item.id);
            const _selectedCharacters = [
                ...selectedCharacters,
                ...newChars?.filter((item) => !selectedCharactersIds.includes(item.id)),
            ];

            const contentChars = _selectedCharacters?.filter((item) => content?.mentoroids?.includes(item.id));
            const chapterChars = _selectedCharacters?.filter((item) => !content?.mentoroids?.includes(item.id));

            const _newChars = contentChars.concat(chapterChars);
            const updatedCharacters = _newChars.map((character, index) => {
                return {
                    ...character,
                    isAction: index === 0 ? true : false,
                    isVoice: index === 0 ? true : false,
                    isChecked: index === 0 ? true : false,
                };
            });

            setSelectedCharacters(updatedCharacters);
            const _blocks = cloneDeep(blocks);

            const removedCharBlocks = draftBlocks?.filter((item) =>
                item?.characters?.find((item2) => removeChar.includes(item2.id) && item2?.isVoice)
            );

            const removedCharBlocksIds = removedCharBlocks?.map((item) => item.id);

            _blocks?.forEach((block) => {
                if (removedCharBlocksIds?.includes(block.id)) {
                    block.characters[0].isVoice = true;
                }

                const _newChars = selectedCharacters?.map((s, index) => {
                    let isAction, isVoice, isChecked;

                    if (chapterId === 'createChapter') {
                        isAction = index === 0 ? true : false;
                        isVoice = index === 0 ? true : false;
                        isChecked = index === 0 ? true : false;
                    } else {
                        isAction = block?.characters?.find((item) => item.id === s.id)?.isAction ?? false;
                        isVoice = block?.characters?.find((item) => item.id === s.id)?.isVoice ?? false;
                        isChecked = !!s.isChecked;
                    }

                    return {
                        id: s.id,
                        avatar: s.avatar,
                        isAction: isAction,
                        isShow: s.isShow,
                        isVoice: block?.type === 'control' ? false : isVoice,
                        position: s.position || DEFAULT_POS,
                        voiceId: s.defaultVoice ?? '',
                        motionId: s.defaultMotion ?? '',
                        characterPrompt1: s.characterPrompt1 ?? '',
                        characterPrompt2: s.characterPrompt2 ?? '',
                        isChecked: isChecked,
                        isURoidTemplate: s.isURoidTemplate,
                    };
                });

                block.characters = [..._newChars];
                block?.characters?.forEach((char: CharacterBlock) => {
                    const findVoice = block?.characters.find((item) => item?.isVoice);
                    if (!Boolean(findVoice)) {
                        block?.characters?.forEach((char: CharacterBlock) => {
                            char.isVoice = false;
                        });
                    }
                });
            });
            setBlocks(_blocks);
        }
    }, [characters]);
    const handleRemoveChar = (char: Character) => {
        setSelectedCharacters(selectedCharacters?.filter((item) => item.id !== char.id));
        setAllChars(
            allChars?.map((item) => {
                if (item.id === char.id) {
                    item.isChecked = false;
                }
                return item;
            })
        );
        setChapter({ ...chapter, mentoroids: chapter?.mentoroids?.filter((item) => item !== char.id) });
        const _blocks = cloneDeep(blocks);
        _blocks?.forEach((block) => {
            block.characters = block?.characters?.filter((item) => item.id !== char.id);
            const findVoice = block?.characters.find((item) => item?.isVoice);
            if (!Boolean(findVoice)) {
                const findFirstShowedChar = block?.characters.find((item) => item?.isShow);
                if (findFirstShowedChar) {
                    findFirstShowedChar.isVoice = true;
                }
            }
            setBlocks(_blocks);
        });
    };
    const handleChange = (e: any, id: string) => {
        const newChars = cloneDeep(allChars);
        const index = newChars.findIndex((item) => item.id === e.target.id);
        newChars[index].isChecked = e.target.checked;
        const _newChars = newChars
            .filter((item) => item.isChecked || content?.mentoroids.find((c) => c === item.id))
            .map((item) => selectedCharacters?.find((item2) => item2.id === item.id) || item);
        const contentChars = _newChars?.filter((item) => content?.mentoroids?.includes(item.id));
        const chapterChars = _newChars?.filter((item) => !content?.mentoroids?.includes(item.id));

        const hasAction = chapterChars.some((character) => character.isAction);
        const hasVoice = chapterChars.some((character) => character.isVoice);

        const updatedCharacters = chapterChars.map((character, index) => {
            if (index === 0) {
                const isAction = hasAction ? character.isAction : true;
                const isVoice = hasVoice ? character.isVoice : true;

                return {
                    ...character,
                    isAction,
                    isVoice,
                };
            }

            return character;
        });
        setSelectedCharacters(contentChars.concat(updatedCharacters));
        setAllChars(newChars);
        if (!e.target.checked) {
            setRemoveChar([...removeChar, id]);
        }
    };
    const handleSelectChar = (char: Character, event: React.ChangeEvent<HTMLInputElement>) => {
        selectCharLogic(char, event, selectedCharacters, blocks, setSelectedCharacters, setBlocks);
    };
    const onClose = () => {
        setAllChars(draftChars);
        setSelectedCharacters(draftSelectedChars);
        setOpen(false);
        setOpenType('');
        setRemoveChar([]);
        setDraftBlocks(blocks);
    };
    const characterList = useMemo(() => {
        let characters = [];
        switch (openType) {
            case 'mroid':
                characters = allChars?.filter((item) => !item?.isURoidTemplate);
                if ([PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.PRO].includes(studio?.plan)) {
                    characters = characters?.filter((item) => item.userId == studio.id || item?.availableForFreePlan);
                }
                break;
            case 'uroid':
                characters = allChars?.filter((item) => item?.isURoidTemplate);
                if ([PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.PRO].includes(studio?.plan)) {
                    characters = characters?.filter((item) => item.userId == studio.id);
                }
                break;
            default:
        }

        return characters;
    }, [allChars, openType, studio]);

    const listChars = useMemo(() => {
        if (openType) return draftSelectedChars;
        return selectedCharacters;
    }, [selectedCharacters, draftSelectedChars, openType]);

    return (
        <div>
            <div className={'flex items-center'}>
                <span className={'font-bold'}>Mroid</span>
                <div className={'w-[1px] h-[50px] bg-[#BDDAFC] mx-[6px]'} />
                <div
                    className={`flex max-w-[188px] [@media(min-width:3500px)]:min-w-full overflow-x-auto overflow-y-hidden h-auto gap-2 pr-2`}
                >
                    {listChars?.map((char) => {
                        if (char?.id?.includes('uRoid')) return null;
                        return (
                            <div key={'header_block_' + char.id} className={'pl-1'}>
                                <CharacterSettingComponent
                                    removeCharacter={() => handleRemoveChar(char)}
                                    hasDeleteIcon={!content?.mentoroids?.includes(char.id)}
                                    src={char.avatar}
                                    checked={char.isShow}
                                    height={50}
                                    width={50}
                                    isCheckbox={true}
                                    onchange={(e) => handleSelectChar(char, e)}
                                />
                            </div>
                        );
                    })}
                </div>
                <IconButton
                    className={'h-[50px] w-[50px] bg-[#C5DCF5] hover:scale-110'}
                    onClick={() => {
                        setDraftSelectedChars(selectedCharacters);
                        setDraftChars(allChars);
                        setOpen(!open);
                        setOpenType('mroid');
                        setDraftBlocks(blocks);
                    }}
                >
                    <AddIcon />
                </IconButton>
            </div>
            <div
                className={classNames('', {
                    disable: isLooked,
                })}
            >
                {chapter?.chapterType !== 'createURoid' && (
                    <div className={'flex items-center pt-3 pb-2'}>
                        <span className={'font-bold pr-[2px]'}>Uroid</span>
                        <div className={'w-[1px] h-[50px] bg-[#BDDAFC] mx-[6px]'} />
                        <div
                            className={`flex max-w-[188px] [@media(min-width:3500px)]:min-w-full overflow-x-auto overflow-y-hidden h-auto gap-2 pr-2`}
                        >
                            {listChars?.map((char) => {
                                if (!char?.id.includes('uRoid')) return null;
                                return (
                                    <div key={'header_block_' + char.id} className={'pl-1'}>
                                        <CharacterSettingComponent
                                            removeCharacter={() => handleRemoveChar(char)}
                                            hasDeleteIcon={!content?.mentoroids?.includes(char.id)}
                                            src={char.avatar}
                                            checked={char.isShow}
                                            height={50}
                                            width={50}
                                            isCheckbox={true}
                                            onchange={(e) => handleSelectChar(char, e)}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                        <IconButton
                            className={'h-[50px] w-[50px] bg-pink-300 hover:scale-110'}
                            onClick={() => {
                                setDraftSelectedChars(selectedCharacters);
                                setDraftChars(allChars);
                                setOpen(!open);
                                setOpenType('uroid');
                                setDraftBlocks(blocks);
                            }}
                        >
                            <AddIcon />
                        </IconButton>
                        {isLooked && (
                            <div
                                className={classNames(
                                    'bg-[#D9D9D9]/50 p-2 mt-2 flex  items-center rounded-md pointer-events-none '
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
                )}
                {open && (
                    <Modal
                        open={open}
                        setOpen={setOpen}
                        btnSubmit={'保存'}
                        actionPosition={'center'}
                        handleClose={() => onClose()}
                        onSubmit={() => onSubmit()}
                        isDisabled={equals(jsonDraftChars, jsonAllChars)}
                        title={'登場可能キャラクターを選択してください。'}
                    >
                        <div>
                            {characterList?.map((item) => {
                                if (content?.mentoroids?.includes(item.id)) return null;
                                return (
                                    <FormControlLabel
                                        key={item.id}
                                        className={'w-full flex gap-2 bg-[#F5F7FB] p-2 my-2 rounded-md'}
                                        control={
                                            <div className={'flex items-center'}>
                                                <Checkbox
                                                    checked={item?.isChecked}
                                                    onChange={(e) => handleChange(e, item.id)}
                                                    id={item.id}
                                                    color="primary"
                                                />
                                                {item?.isURoidTemplate && (
                                                    <img src={item?.avatar} alt="avatar" className={'w-10 h-10'} />
                                                )}
                                            </div>
                                        }
                                        label={item?.name}
                                    />
                                );
                            })}
                        </div>
                    </Modal>
                )}
            </div>
        </div>
    );
}

export default MRoidAndUroidComp;
