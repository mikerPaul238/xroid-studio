import { ASSOCIATE_AI, ASSOCIATE_AI_V2 } from '@src/auth/urls';
import { QaDocTemplate } from '@src/types/qaDocTemplate';
import axios from 'axios';

const create = async (data: QaDocTemplate) => {
    return await axios.post(`${ASSOCIATE_AI_V2}/create`, data);
};

const update = async (data: QaDocTemplate, id: string) => {
    return await axios.put(`${ASSOCIATE_AI_V2}/update/${id}`, data);
};

const remove = async (id: string) => {
    return await axios.post(`${ASSOCIATE_AI}/delete/${id}`);
};

const getById = async (id: string) => {
    const { data } = await axios.get(`${ASSOCIATE_AI_V2}/${id}`);
    return data;
};

const getAll = async (params) => {
    const _searchParams = new URLSearchParams(params as any).toString();
    const _params = _searchParams ? `?${_searchParams}` : '';
    return await axios.get(`${ASSOCIATE_AI_V2}${_params}`);
};

const AssociateService = { create, update, remove, getById, getAll };

export default AssociateService;
