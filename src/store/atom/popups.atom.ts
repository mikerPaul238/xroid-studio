import { atom, useAtom } from 'jotai';
import { PopupData } from '@src/types/types';

const popupsAtom = atom<PopupData[]>([]);
export const usePopup = () => useAtom(popupsAtom);
