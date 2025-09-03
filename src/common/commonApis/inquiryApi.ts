import axios from 'axios';
import { INQUIRY_URL } from '@src/auth/urls';

interface Params {
    id?: string;
    type?: number;
    reasons?: string;
    familyName?: string;
    givenName?: string;
    email?: string;
    memo?: string;
}

export interface ListParams {
    page?: number;
    size?: number;
    keyword?: string;
    type?: string;
}

const create = async (data: Params) => {
    const res = await axios.post(INQUIRY_URL, data);
    return res?.data || null;
};

const getList = async (params: ListParams) => {
    const res = await axios.get(INQUIRY_URL, { params });
    return res.data.data;
};
const update = async (data: Params) => {
    const res = await axios.post(INQUIRY_URL + '/update', data);
    return res.data.data;
};

const InquiryApi = {
    create,
    getList,
    update,
};

export default InquiryApi;
