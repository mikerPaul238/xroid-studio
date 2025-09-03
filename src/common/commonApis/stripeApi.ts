import axios from 'axios';

interface Params {
    priceId: string;
    userId: string;
    packageId: string;
    callbackUrl: string;
}

const checkout = async (payload: Params) => {
    const { data } = await axios.post('/client/stripe/create-checkout-session', payload);
    return data.data.url;
};

const subscription = async (payload: any) => {
    const { data } = await axios.post('/client/stripe/create-subscription', payload);
    return data.data.url;
};

const customer = async (payload: any) => {
    const { data } = await axios.post('/client/stripe/customer', payload);
    return data.data.url;
};

const destroy = async () => {
    const { data } = await axios.delete('/client/stripe/destroy');
    return data.data;
};

const StripeApi = {
    checkout,
    subscription,
    customer,
    destroy
};

export default StripeApi;
