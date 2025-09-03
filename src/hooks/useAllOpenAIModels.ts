import OpenAIApi from '@src/common/commonApis/openAIApi';
import useSWRImmutable from 'swr/immutable';

const useAllOpenAIModels = () => {
    const { data, error, isLoading, mutate } = useSWRImmutable('all_model_openai', OpenAIApi.getAllOpenAIModels, {});
    return { data, error, isLoading, mutate };
};

export default useAllOpenAIModels;
