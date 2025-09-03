import axios from 'axios';
import { USER_TOKEN } from '@src/auth/urls';

export const create = async (data: any) => {
    return await axios.post(`${USER_TOKEN}/genarate`, data);
};

export const checkToken = async (token: string) => {
    return await axios.get(`${USER_TOKEN}/check/${token}`);
};

const TokenApi = {
    create,
    checkToken,
};

export default TokenApi;
