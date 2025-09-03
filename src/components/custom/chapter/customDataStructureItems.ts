import { Block, BlockChatGptVersionSetting, BlockChatGptVersionUserChoice } from '@src/types/block';
import { DataStructure } from '@src/types/types';
import { getId } from '@src/common/getId';
import { LLM_VERSION_SETTING } from '@src/configs/constants';

type props = {
    _blocks: Block[];
    contentStructItems: DataStructure[];
};

export const dataStructureItems = ({ _blocks, contentStructItems }: props) => {
    const versionBlock = _blocks?.find(
        (item) => item.type === 'versionUserChoice' || item.type === LLM_VERSION_SETTING
    ) as BlockChatGptVersionUserChoice | BlockChatGptVersionSetting;
    if (contentStructItems?.length == 0) {
        return [
            {
                fieldPath: versionBlock?.data?.chatTitle,
                id: getId('storageItem_', 10),
                type: 'text',
                isDeleted: false,
            },
        ];
    } else {
        if (contentStructItems?.find((item) => item?.id === versionBlock?.data?.dataStructureId)) {
            return contentStructItems?.map((item) => {
                if (item?.id === versionBlock?.data?.dataStructureId) {
                    return {
                        ...item,
                        fieldPath: versionBlock?.data?.chatTitle,
                        type: 'text',
                        isDeleted: false,
                    };
                } else return item;
            });
        } else
            return [
                ...contentStructItems,
                {
                    fieldPath: versionBlock?.data?.chatTitle,
                    id: getId('storageItem_', 10),
                    type: 'text',
                    isDeleted: false,
                },
            ];
    }
};
