import React, { useEffect, useState } from 'react';
import { Checkbox, FormControlLabel } from '@mui/material';
import DialogCustom from '@src/components/DialogCustom';
import { updateContent } from '@src/common/commonApis/contentsApi';
import { saveError, saveSuccess } from '@src/utils/toastStatus';
import { Character } from '@src/types/types';
import { useAtomValue, useSetAtom } from 'jotai';
import { charactersAtom } from '@src/store/atom/characters.atom';
import { isFunction, isNull } from 'lodash';
import { contentAtom } from '@src/store/atom/contents.atom';
import { useGetChapterByContentId } from '@src/hooks/useGetChaptersByContentId';
import { toast } from 'react-toastify';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';

type Props = {
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    characters?: Character[];
    selectedChars?: Character[];
    contentLoading?: boolean;
    onSave?: () => void;
};

function MentoroidItemContent({ open, setOpen, characters, selectedChars, contentLoading, onSave }: Props) {
    const content = useAtomValue(contentAtom);
    const [charactersState, setCharactersState] = useState<Character[]>([]);
    const setCharacters = useSetAtom(charactersAtom);
    const studio = useAppSelector((state) => state.studioReducer.studio);

    useEffect(() => {
        let _characters: Character[] = characters?.map((item) => {
            if (content?.mentoroids?.find((id) => item?.id === id)) {
                return { ...item, isChecked: true };
            } else {
                return { ...item, isChecked: false };
            }
        });
        if (!content) {
            _characters = [...characters];
        }
        if ([PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.PRO].includes(studio?.plan)) {
            _characters = _characters?.filter((item) => item.userId == studio.id || item?.availableForFreePlan);
        }
        setCharactersState(_characters);
    }, [characters, content?.mentoroids, selectedChars, studio]);

    const { chapters } = useGetChapterByContentId(content?.id);

    const handleChange = (e) => {
        const { id, checked } = e.target;
        const filterCharactersIsUsing = chapters?.filter((item) => item?.actionCharacterIds?.includes(id));
        if (!e.target.checked && filterCharactersIsUsing?.length > 0) {
            toast.error(
                `${charactersState?.find((item) => item?.id === id)?.name}キャラクターはシナリオ${filterCharactersIsUsing?.map((item) => item?.title).join(' ,')}で使われているため削除できません。`
            );
            return;
        }
        const idx = charactersState.findIndex((item) => item?.id === id);
        if (idx !== -1) {
            const _characters = [...charactersState];
            _characters[idx].isChecked = checked;
            setCharactersState(_characters);
        }
    };
    const onSubmit = async () => {
        if (!content) {
            setCharacters(charactersState);
            setOpen(false);
            return;
        }
        try {
            const data = {
                ...content,
                mentoroids: charactersState?.filter((item) => item?.isChecked)?.map((item) => item?.id),
            };
            await updateContent(data);
            saveSuccess();
            setOpen(false);
        } catch (err) {
            saveError();
        }
    };

    return (
        <DialogCustom
            open={open}
            setOpen={setOpen}
            title={'登場可能キャラクターを選択してください。'}
            onClick={() => {
                isFunction(onSave) ? onSave() : onSubmit();
            }}
        >
            <div className={'w-full'}>
                {((!contentLoading && !isNull(content)) || charactersState) &&
                    charactersState?.map((item) => {
                        if (item?.isURoidTemplate) return null;
                        return (
                            <FormControlLabel
                                key={item.id}
                                className={'w-full flex gap-2 bg-[#F5F7FB] py-2 my-2 rounded-md'}
                                control={
                                    <Checkbox
                                        checked={item?.isChecked || false}
                                        onChange={handleChange}
                                        id={item.id}
                                        color="primary"
                                    />
                                }
                                label={item.name}
                            />
                        );
                    })}
            </div>
        </DialogCustom>
    );
}

export default MentoroidItemContent;
