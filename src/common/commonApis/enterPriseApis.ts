import axios from 'axios';
import { USER } from '@src/auth/urls';
import { auth } from '@src/configs/firebase';

type EnterpriseData = {
    studioKey: string;
    openAPIKey: string;
    endpoint: string;
    isPublic: boolean;
    firebaseConfig?: any;
};
const createEnterprise = async (data: EnterpriseData) => {
    return await axios.post(`${USER}/enterprise-setting`, data);
};

const getEnterprise = async (id: string) => {
    const res = await axios.get(`${USER}/enterprise-setting?userId=${id}`);
    return res.data.data;
};

export { createEnterprise, getEnterprise };
