import OpenAIApi from '@src/common/commonApis/openAIApi';
import useSWRImmutable from 'swr/immutable';

const useAllGeminiModels = () => {
    const { data, error, isLoading, mutate } = useSWRImmutable('all_model_gemini', OpenAIApi.getAllGeminiModels, {});
    return { data, error, isLoading, mutate };
};

export default useAllGeminiModels;
