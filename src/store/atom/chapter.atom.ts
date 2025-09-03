import { atom } from 'jotai';
import { Chapter } from '@src/types/types';

const chapterAtom = atom<Array<Chapter>>([]);

export { chapterAtom };
