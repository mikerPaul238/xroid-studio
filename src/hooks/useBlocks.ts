import { useCollectionData } from 'react-firebase-hooks/firestore';
import { useEffect, useState } from 'react';
import { blocksColRef } from '@src/common/firebase/dbRefs';
import { useAtom } from 'jotai';
import { blocksAtom } from '@src/store/atom/blocks.atom';
import { rerenderOutputGroupsImageEnecolor, rerenderOutputGroupsTextEnecolor } from '@src/utils/blockEnecolor';
import { newBlockData } from '@src/common/newBlockData';
import {
    UROID_CHARPROMPT,
    UROID_DEFAULTIMAGE,
    UROID_DEFAULTVOICE,
    UROID_DES,
    UROID_NAME,
    UROID_THUMB,
    TEXT_V2,
} from '@src/configs/constants';
import { Block } from '@src/types/block';
import { useRouter } from 'next/router';

function useBlocks(chapterId: string) {
    const [blocks, setBlocks] = useAtom(blocksAtom);
    const [oldBlocks, setOldBlocks] = useState<Block[]>([]);
    const _blocksColRef = chapterId && blocksColRef(chapterId);
    const [value, loading, error] = useCollectionData(_blocksColRef);
    const [allBlocks, setAllBlocks] = useState<Block[]>([]);
    const router = useRouter();
    const isCreateURoid = router.query?.isCreateURoid;

    useEffect(() => {
        if (error || loading || (!loading && !value)) {
            setBlocks(null);
            setOldBlocks(null);
            setAllBlocks(null);
            return;
        }

        const _blocks = value
            .map((document) => {
                return {
                    ...document,
                    id: document.id,
                } as Block;
            })
            .filter((item: any) => item.isDeleted !== true);

        const _allBlocks = value.map((document) => {
            return {
                ...document,
                id: document.id,
            } as Block;
        });

        const reorderEnecolorBlocks = reorderOutpuGroupForTextAndEnecolorBlock(_blocks);

        addControlBlock(reorderEnecolorBlocks);
        addUroidBlock(reorderEnecolorBlocks);
        setOldBlocks(_blocks);
        setBlocks(reorderEnecolorBlocks);
        setAllBlocks(_allBlocks);
    }, [value, error, loading, chapterId]);

    const reorderOutpuGroupForTextAndEnecolorBlock = (blocks) => {
        const newBlocks = [];
        blocks?.forEach((item: any) => {
            switch (item.type) {
                case 'text':
                case 'enecolor_rank_text':
                    const rankTextBlock = {
                        ...item,
                        data: {
                            ...item.data,
                            groupsText: rerenderOutputGroupsTextEnecolor(item?.data.output_type, item?.data.groupsText),
                        },
                    };
                    newBlocks.push({ ...rankTextBlock });
                    break;
                case 'enecolor_rank_img':
                    const rankImgBlock = {
                        ...item,
                        data: {
                            ...item.data,
                            groupsImg: rerenderOutputGroupsImageEnecolor(item?.data.output_type, item?.data.groupsImg),
                        },
                    };
                    newBlocks.push({ ...rankImgBlock });
                    break;
                default:
                    newBlocks.push({ ...item });
            }
        });

        return newBlocks;
    };

    const addControlBlock = (newBlocks) => {
        if (chapterId === 'createChapter') {
            newBlocks.push(newBlockData('control', []));
            newBlocks.push(newBlockData(TEXT_V2, []));
        }
    };
    const addUroidBlock = (newBlocks) => {
        if (chapterId === 'createChapter' && isCreateURoid === 'true') {
            newBlocks.push(newBlockData(UROID_NAME, [])),
                newBlocks.push(newBlockData(UROID_DES, [])),
                newBlocks.push(newBlockData(UROID_THUMB, [])),
                newBlocks.push(newBlockData(UROID_DEFAULTIMAGE, [])),
                newBlocks.push(newBlockData(UROID_DEFAULTVOICE, [])),
                newBlocks.push(newBlockData(UROID_CHARPROMPT, []))
        }
    };

    return { blocks, setBlocks, loading, error, allBlocks, oldBlocks };
}

export default useBlocks;
