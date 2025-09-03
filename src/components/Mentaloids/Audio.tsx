import { Button } from '@src/components/Mentaloids/base/Button';
import Bubble from '@src/components/Mentaloids/base/Bubble';
import React, { SetStateAction, useMemo, useState } from 'react';
import { useModal } from '@src/hooks/useModal';
import { AudioModal } from '@src/components/Mentaloids/modal';
import { Character, Voice } from '@src/types/types';
import { useAtom } from 'jotai';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { ENA_AND_RABBIT_ID, OWNER_IDS } from '../../../common/ownerId';
import useGetCharacter from '@src/hooks/useGetCharacter';
import useGetAllCharacterVoice from '@src/hooks/useGetAllCharacterVoice';
import { disableSoundAtom } from '@src/store/atom/disableSound.atom';
import { PLAN_TYPES } from '@src/constants/plan';
import { useAppSelector } from '@src/redux/store';

export interface AudioProps {
    selectedChar: Character;
    setSelectedChar: React.Dispatch<SetStateAction<Character>>;
    voiceDefault?: any;
    setVoiceDefault?: React.Dispatch<React.SetStateAction<any>>;
}

function AudioRender({ selectedChar, setSelectedChar, voiceDefault, setVoiceDefault }: AudioProps) {
    const [audio, setAudio] = useState(new Audio());
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const { isOpenModal, toggleOpenModal } = useModal();
    const [userInfo] = useAtom(userAtomWithStorage);
    const { allCharacterVoice } = useGetAllCharacterVoice(selectedChar?.id);
    const { character, setCharacter } = useGetCharacter(selectedChar?.id);
    const newVoices = allCharacterVoice?.find((t: Voice) => t?.id === character?.defaultVoice);
    const [disableSound] = useAtom(disableSoundAtom);

    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE].includes(studio?.plan);
    }, [studio]);

    const isAuthor = useMemo(() => {
        if ([PLAN_TYPES.ADMIN].includes(studio?.plan)) return true;
        return studio?.id == selectedChar?.userId;
    }, [studio, selectedChar]);

    const canNotEdit = isLooked || !isAuthor;

    return (
        <div className={`flex flex-col bg-white`}>
            <div
                className={`flex flex-wrap-reverse gap-12 border-b-2 w-full px-6 py-3 justify-center laptop:justify-start laptop:flex-wrap`}
            >
                <div className={`flex gap-3 items-center flex-col laptop:flex-row w-full laptop:w-auto`}>
                    <div className={`min-w-fit`}>ヴォイス</div>
                    <Button onClick={toggleOpenModal} disabled={canNotEdit}></Button>
                </div>
                <div className={`flex flex-wrap gap-3 items-center justify-center laptop:justify-start`}>
                    <div className={`min-w-fit`}>デフォルトの声</div>
                    <Bubble
                        isInChapters={canNotEdit}
                        toggleOpenModal={toggleOpenModal}
                        textVoice={newVoices}
                        selectedChar={selectedChar}
                        setSelectedChar={setSelectedChar}
                        voiceDefault={character}
                        setVoiceDefault={setCharacter}
                        isDefault={true}
                        audio={audio}
                        setAudio={setAudio}
                        disabled={disableSound}
                    />
                </div>
            </div>
            <div className={`flex laptop:flex-wrap overflow-x-auto gap-6 p-6 justify-center laptop:justify-start`}>
                {allCharacterVoice?.map((t, index) => (
                    <Bubble
                        isInChapters={canNotEdit}
                        toggleOpenModal={toggleOpenModal}
                        key={index}
                        textVoice={t}
                        selectedChar={selectedChar}
                        setSelectedChar={setSelectedChar}
                        voiceDefault={voiceDefault}
                        setVoiceDefault={setVoiceDefault}
                        isDefault={t?.isDefault}
                        audio={audio}
                        setAudio={setAudio}
                        disabled={disableSound}
                    />
                ))}
            </div>
            <AudioModal
                isOpen={isOpenModal}
                handleClose={toggleOpenModal}
                selectedChar={selectedChar}
                setSelectedChar={setSelectedChar}
            />
        </div>
    );
}

export default AudioRender;
