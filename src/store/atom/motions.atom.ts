import { atom } from 'jotai';
import { Pose } from '@src/types/types';

export const posesAtom = atom<Pose[]>([]);
