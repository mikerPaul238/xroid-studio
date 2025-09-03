import { TEXT_V2 } from './../../configs/constants';
import { newBlockData } from '@src/common/newBlockData';
import { Block } from './../../types/block';
import { CharacterBlock } from './../../types/types';
import SheetApi from '@src/common/commonApis/sheetApi';

const getTextBlockFromSheet = async (spreadsheetId: string, actionCharacter: CharacterBlock[]): Promise<Block[]> => {
    const data = (await SheetApi.getFirstCol({ spreadsheetId: spreadsheetId })) as string[];
    const textList = data?.filter((text) => text.startsWith('[text]'))?.map((text) => text.split('[text]').join(''));
    const newBlockList = textList.map((text) =>
        newBlockData(TEXT_V2, actionCharacter, undefined, undefined, undefined, undefined, text)
    );
    return newBlockList;
};

export default getTextBlockFromSheet;
