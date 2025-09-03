import { Block, BlockVideo } from '@src/types/block';
import { VIMEO, YOUTUBE } from '@src/configs/constants';
import { patternVimeo, patternYoutube } from '@src/components/custom/chapter/screnarioContents/VideoTemplate';

export const getIdInValidVideo = (blocks: Block[]) => {
    let idInValids = [];
    const regexYoutube = new RegExp(patternYoutube);
    const regexVimeo = new RegExp(patternVimeo);
    blocks?.forEach((block) => {
        if (block.type !== YOUTUBE && block.type !== VIMEO) return;
        const _block = { ...block } as BlockVideo;
        if (!regexYoutube.test(_block.data.url) || !regexVimeo.test(_block.data.url)) {
            idInValids.push(_block.id);
        }
    });
    return idInValids[0];
};
