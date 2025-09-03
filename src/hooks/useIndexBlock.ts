import { PROMPT_ANSWER_TYPES } from '@src/configs/constants';
import { blocksAtom } from '@src/store/atom/blocks.atom';
import { useAtomValue } from 'jotai';
import { useMemo } from 'react';

const useIndexBlock = (id: string) => {
    const blocks = useAtomValue(blocksAtom);

    const indexBlock: Record<string, number> = useMemo(() => {
        let index = 1;

        const indexBlock: Record<string, number> = {};

        for (let i = 0; i < blocks?.length; i++) {
            if (PROMPT_ANSWER_TYPES.includes(blocks[i].type)) {
                indexBlock[blocks[i].id] = index - 1;
            } else {
                indexBlock[blocks[i].id] = index++;
            }
        }

        return indexBlock;
    }, [blocks]);

    return indexBlock[id];
};

export default useIndexBlock;
