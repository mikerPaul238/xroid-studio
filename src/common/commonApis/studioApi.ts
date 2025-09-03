import axios, { AxiosRequestConfig } from 'axios';
import { STUDIO_URL } from '@src/auth/urls';
import { UserPlan } from '@src/types/types';

interface Params {
    avatar: string;
    name: string;
    authorName: string;
    studioId?: string;
}

export interface ListParams {
    page?: number;
    size?: number;
    keyword?: string;
    plan?: string;
}

const create = async (data: Params) => {
    const res = await axios.post(`${STUDIO_URL}`, data);
    return res?.data || null;
};

const updateStudio = async (data: Params) => {
    const res = await axios.put(`${STUDIO_URL}/update-studio`, data);
    return res?.data || null;
};

const getByIds = async (id: string | string[]) => {
    return await axios.get(`${STUDIO_URL}/${id}`);
};

const update = async (data: UserPlan, id: string) => {
    const res = await axios.post(`${STUDIO_URL}/${id}`, data);
    return res.data.data;
};

const getInfo = async (config?: AxiosRequestConfig | undefined) => {
    const res = await axios.get('/v2/studios/info', { ...config });
    return res.data.data;
};

const getList = async (params: ListParams) => {
    const res = await axios.get('/v2/studios', { params });
    return res.data.data;
};

const setCube = async (data) => {
    const res = await axios.post(`/v2/studios/add-cube`, data);
    return res.data.data;
};

const invite = async (data) => {
    const res = await axios.post(`/v2/studios/invite`, data);
    return res.data.data;
};

const StudioApi = {
    create,
    update,
    getByIds,
    updateStudio,
    getInfo,
    getList,
    setCube,
    invite,
};

export default StudioApi;
