import { Character } from '@src/types/types';

export const getListCharactersIsShowed = (charList: Character[]) => {
    if (!charList) return [];
    return charList.filter((c: Character) => {
        return c.isShow;
    });
};
