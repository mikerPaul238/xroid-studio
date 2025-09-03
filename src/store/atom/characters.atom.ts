import { atom } from 'jotai';
import { Character } from '@src/types/types';

const charactersAtom = atom<Character[]>([]);

export { charactersAtom };
