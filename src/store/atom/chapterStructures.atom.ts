import { atom } from 'jotai';
import { NewDataStructure } from '@src/types/types';

export const chapterStructures = atom<NewDataStructure[]>([]);
