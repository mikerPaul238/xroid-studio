import { atom } from 'jotai';
import { Studio } from '@src/types/types';

const studioAtom = atom<Studio>({});

export { studioAtom };
