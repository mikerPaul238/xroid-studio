import { PROMPT_CATEGORIES_URL } from '@src/auth/urls';
import { PromptCategoryValues } from '@src/types/promptCategory';
import axios from 'axios';

const getAll = async () => {
    return await axios.get(`${PROMPT_CATEGORIES_URL}`);
};

const getAllAdmin = async (ownerId: string) => {
    return await axios.get(`${PROMPT_CATEGORIES_URL}?ownerId=${ownerId}`);
};

const create = async (data: PromptCategoryValues) => {
    return await axios.post(`${PROMPT_CATEGORIES_URL}/create`, data);
};

const update = async (data: PromptCategoryValues) => {
    return await axios.put(`${PROMPT_CATEGORIES_URL}/update`, data);
};

const remove = async (id: string) => {
    return await axios.delete(`${PROMPT_CATEGORIES_URL}/delete/${id}`);
};

const PromptCategoryApi = {
    getAll,
    getAllAdmin,
    create,
    update,
    remove,
};

export default PromptCategoryApi;
