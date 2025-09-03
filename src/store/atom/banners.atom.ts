import { atom, useAtom } from 'jotai';
import { BannerData } from '@src/types/types';

const bannersAtom = atom<BannerData[]>([]);
export const useBanner = () => useAtom(bannersAtom);
