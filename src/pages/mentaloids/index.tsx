import React, { useEffect, useState } from 'react';
import Info from '@src/components/Mentaloids/Info';
import AudioRender from '@src/components/Mentaloids/Audio';
import Animation from '@src/components/Mentaloids/Animation';
import { Character, TextVoice } from '@src/types/types';
import { useCharacters } from '@src/hooks/useCharacters';
import LinearProgress from '@mui/material/LinearProgress';
import { useAtom } from 'jotai';
import { disableSoundAtom } from '@src/store/atom/disableSound.atom';
import { NextSeo } from 'next-seo';

function Mentaloids() {
    const { characters, loading } = useCharacters();
    const [selectedChar, setSelectedChar] = useState<Character>(null);
    const [voiceDefault, setVoiceDefault] = useState<TextVoice>(undefined);
    const [disableSound] = useAtom(disableSoundAtom);
    const [audio, setAudio] = useState(new Audio());
    useEffect(() => {
        if (loading) return;
        setSelectedChar(characters?.filter((item) => !item?.isURoidTemplate)?.at(-1));
    }, [characters?.length]);
    return loading ? (
        <LinearProgress />
    ) : (
        <>
            <NextSeo title="メンタロイド" />
            <div className="flex flex-col gap-6 my-9 ml-6 mr-6 laptop:mr-24">
                <Info
                    characters={characters?.filter((item) => !item?.isURoidTemplate)}
                    selectedChar={selectedChar}
                    setSelectedChar={setSelectedChar}
                    audio={audio}
                    setAudio={setAudio}
                    disableSound={disableSound}
                />
                <AudioRender
                    selectedChar={selectedChar}
                    setSelectedChar={setSelectedChar}
                    voiceDefault={voiceDefault}
                    setVoiceDefault={setVoiceDefault}
                />
                <Animation selectedChar={selectedChar} />
            </div>
        </>
    );
}

export default Mentaloids;
