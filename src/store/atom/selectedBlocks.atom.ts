import { atom } from 'jotai';
import { Block } from '@src/types/block';

export const selectedBlocksAtom = atom<Block[]>([]);
