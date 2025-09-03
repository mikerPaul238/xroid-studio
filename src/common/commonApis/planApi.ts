import axios, { AxiosRequestConfig } from 'axios';

const create = async (data: any) => {
    const res = await axios.post(`/v2/plans`, data);
    return res?.data || null;
};

const update = async (data: any, id: string) => {
    const res = await axios.put(`/v2/plans/${id}`, data);
    return res.data.data;
};

const remove = async (id: string) => {
    return await axios.delete(`/v2/plans/${id}`);
};

const getList = async (params: any) => {
    const res = await axios.get('/v2/plans', { params });
    return res.data.data;
};

const getClientList = async () => {
    const res = await axios.get('/client/plans');
    return res.data.data;
};

const PlanApi = {
    create,
    update,
    remove,
    getList,
    getClientList,
};

export default PlanApi;
