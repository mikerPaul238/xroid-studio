import { atom } from 'jotai';
import { Character } from '@src/types/types';

export const selectedCharacterInContentAtom = atom<Character[]>([]);
