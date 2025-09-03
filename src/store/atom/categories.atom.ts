import { atom } from 'jotai';
import { Category } from '@src/types/types';

const categoryAtom = atom<Category[]>([]);

export { categoryAtom };
