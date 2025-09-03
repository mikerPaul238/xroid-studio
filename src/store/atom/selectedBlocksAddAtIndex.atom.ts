import { atom } from 'jotai';
import { Block } from '@src/types/block';

export const selectedBlocksAddAtIndexAtom = atom<Block[]>([]);
