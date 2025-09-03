import axios from 'axios';
import { MENTOROID_V2 } from '@src/common/constants';

const getAllOpenAIModels = async () => {
    const { data } = await axios.get(`${MENTOROID_V2}/openai/models`);
    return data.data;
};

const getAllGeminiModels = async () => {
    const { data } = await axios.get(`${MENTOROID_V2}/gemini/models`);
    return data.data;
};

const OpenAIApi = {
    getAllOpenAIModels,
    getAllGeminiModels,
};

export default OpenAIApi;
