import { Package } from './../../types/types';
import { PACKAGE_LIST_URL, PACKAGE_URL } from '@src/auth/urls';
import axios from 'axios';

interface paymentParams {
    deviceId: string;
    packageId: string;
    platform: 'Web' | 'IOS' | 'Android';
    purchaseID: string;
}
export interface ListParams {
    page?: number;
    size?: number;
    keyword?: string;
    type?: string;
}

const getPackage = async (userId: string) => {
    const { data } = await axios.get(`/client/packages?userId=${userId}`);
    return data?.data?.packages;
};

const payment = async (params: paymentParams) => {
    const { data } = await axios.post('/v2/packages/payment', params);
    return data.data;
};
const getListPackage = async (params: ListParams) => {
    const res = await axios.get(PACKAGE_LIST_URL, { params });
    return res.data.data;
};
const create = async (data: Package) => {
    const res = await axios.post(`${PACKAGE_URL}`, data);
    return res?.data || null;
};

const getByIds = async (id: string) => {
    return await axios.get(`${PACKAGE_URL}/${id}`);
};

const remove = async (id: string) => {
    return await axios.delete(`${PACKAGE_URL}/${id}`);
};

const update = async (data: Package, id: string) => {
    const res = await axios.put(`${PACKAGE_URL}/${id}`, data);
    return res.data.data;
};

const PackageApi = {
    getPackage,
    getListPackage,
    payment,
    create,
    getByIds,
    update,
    remove,
};

export default PackageApi;
