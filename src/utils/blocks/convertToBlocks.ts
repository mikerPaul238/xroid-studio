import { generateBlock } from './generateBlock';

const convertStringToBlocks = (blocksString: string) => {
    const blocks = [];

    blocksString.split('\n\n').some((bs) => {
        if (bs.trim() !== '' && bs.includes('[')) {
            const [rawType, rawValue] = bs.split(']:');
            const type = rawType.replace('[', '').replace(']', '').trim();
            const block = generateBlock(type, rawValue);
            blocks.push(block);
        }
    });
    return blocks;
};

export { convertStringToBlocks };
