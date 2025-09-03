import axios from 'axios';
import { PROMPTS_URL } from '@src/auth/urls';
import { PromptValues } from '@src/types/prompt';

export const create = async (data: PromptValues) => {
    return await axios.post(`${PROMPTS_URL}/create`, data);
};
export const update = async (data: PromptValues) => {
    return await axios.put(`${PROMPTS_URL}/update`, data);
};

export const remove = async (id: string) => {
    return await axios.delete(`${PROMPTS_URL}/delete/${id}`);
};

const copy = async (data: PromptValues) => {
    return await axios.post(`${PROMPTS_URL}/copy`, data);
};

export const getById = async (id: string) => {
    return await axios.get(`${PROMPTS_URL}/${id}`);
};

export const share = async (id: string) => {
    return await axios.post(`${PROMPTS_URL}/share/${id}`);
};

const PromptApi = {
    create,
    update,
    remove,
    getById,
    share,
    copy,
};

export default PromptApi;
