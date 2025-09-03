import { Studio } from '@src/types/types';
import StudioApi from '@src/common/commonApis/studioApi';
import { TEST_AND_OWNER_ID } from '../../common/ownerId';

export const fetchOwnerStudios = async (): Promise<Studio[]> => {
    const res = await StudioApi.getByIds(TEST_AND_OWNER_ID);
    return res.data.data;
};
