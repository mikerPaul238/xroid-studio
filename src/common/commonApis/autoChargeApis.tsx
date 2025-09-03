import axios from 'axios';

interface chargeParams {
    packageId: string;
    cubeMin: number;
}

const getAutoCharge = async () => {
    const { data } = await axios.get('/v2/auto-charges');
    return data.data;
};

const autoCharge = async (params: chargeParams) => {
    const { data } = await axios.post('/v2/auto-charges', params);
    return data.data;
};

const AutoChargeApi = {
    getAutoCharge,
    autoCharge,
};

export default AutoChargeApi;
