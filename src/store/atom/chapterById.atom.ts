import { atom } from 'jotai';
import { Chapter } from '@src/types/types';

const chapterByIdAtom = atom({} as Chapter);

export { chapterByIdAtom };
