import { atom, useAtom } from 'jotai';
import { TextList } from '@src/types/types';

const textListAtom = atom<TextList[]>([]);
export const useTextListAtom = () => useAtom(textListAtom);
