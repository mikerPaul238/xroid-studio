import axios from 'axios';

const energyCube = async (userId: string) => {
    const { data } = await axios.get(`/client/energyCube/${userId}`);
    return data?.data?.energyCube || 0;
};

const PurchaseApi = {
    energyCube,
};

export default PurchaseApi;
