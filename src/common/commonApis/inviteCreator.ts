import axios from 'axios';
import { BASE_API_URL_V2 } from '@src/auth/urls';

interface Params {
    emails: string[];
    company: string;
}

const invite = async (params: Params) => {
    return await axios.post(`${BASE_API_URL_V2}/user/invite-creator`, params);
};

const InviteCreatorApi = {
    invite,
};

export default InviteCreatorApi;
