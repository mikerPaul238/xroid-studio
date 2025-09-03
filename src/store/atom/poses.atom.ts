import { atom } from 'jotai';
import { Motion } from '@src/types/types';

export const motionsAtom = atom<Motion[]>([]);
