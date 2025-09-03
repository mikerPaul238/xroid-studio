import { LLM_MODELS_URL } from '@src/auth/urls';
import { MENTOROID_V2 } from '@src/common/constants';
import { LLMModels } from '@src/types/types';
import axios from 'axios';

interface Params {
    context?: string;
    name?: string;
    model?: string;
    service_type?: string;
    index?: number;
    inputPrice?: number;
    outputPrice?: number;
}

export interface ListParams {
    page?: number;
    size?: number;
    keyword?: string;
    serviceType?: string;
    status?: string;
}

interface TestParams {
    service_type: string;
    model: string;
}

export interface SwapParams {
    currentModelId: string;
    newModelId: string;
    studioIds: string[];
}

export interface DeleteParam {
    currentModelId: string;
    newModelId?: string;
}

export const getLLMModels = async (params?: any): Promise<LLMModels> => {
    const { data } = await axios.get(`${MENTOROID_V2}/llmModels`, { params });
    return data.data;
};

const create = async (data: Params) => {
    const res = await axios.post(`${LLM_MODELS_URL}/create`, data);
    return res?.data || null;
};

const getByIds = async (id: string) => {
    return await axios.get(`${LLM_MODELS_URL}/${id}`);
};

const update = async (data: Params, id: string) => {
    const res = await axios.post(`${LLM_MODELS_URL}/update/${id}`, data);
    return res.data.data;
};

const remove = async (value: DeleteParam) => {
    return await axios.post(`${LLM_MODELS_URL}/delete`, value);
};

const getList = async (params: ListParams) => {
    const res = await axios.get(`${LLM_MODELS_URL}/list`, { params });
    return res.data.data;
};

const test = async (data: TestParams) => {
    const res = await axios.post(`${LLM_MODELS_URL}/test`, data);
    return res.data;
};

const checkList = async (id: string) => {
    const res = await axios.get(`${LLM_MODELS_URL}/check/${id}`);
    return res.data;
};

const swap = async (data: SwapParams) => {
    const res = await axios.post(`${LLM_MODELS_URL}/swap`, data);
    return res.data.data;
};

const LlmModelsApi = {
    getLLMModels,
    create,
    getByIds,
    update,
    remove,
    getList,
    test,
    checkList,
    swap
};

export default LlmModelsApi;
