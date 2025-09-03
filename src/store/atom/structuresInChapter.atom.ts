import { atom } from 'jotai';
import { DataStructure } from '@src/types/types';

export const structuresInChapterAtom = atom<DataStructure[]>([]);
