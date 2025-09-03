import { CUBEHISTORY } from '@src/auth/urls';
import { ListParamsCubeHistory } from '@src/components/CubeHistories';
import axios from 'axios';

const getList = async (params: ListParamsCubeHistory) => {
    const resp = await axios.get(CUBEHISTORY, { params });
    return resp.data.data;
};

const CubeHistoryApi = {
    getList,
};

export default CubeHistoryApi;
