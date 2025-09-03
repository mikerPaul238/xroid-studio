import { LLM_MODELS } from '@src/constants/llmModels';
import { getLLMModels } from '../common/commonApis/llmModelsApi';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { values } from 'lodash';
import { useEffect } from 'react';

const useLLMModels = () => {
    const queryClient = useQueryClient();
    const {
        data: models,
        isLoading: loadingModels,
        isFetching,
        error,
    } = useQuery({
        queryKey: ['llm_models'],
        queryFn: getLLMModels,
    });
    useEffect(() => {
        prefetchDefaultVoices().then();
    }, [queryClient]);

    // prefetch and call fetch after stale time 20s
    const prefetchDefaultVoices = async () => {
        await queryClient.prefetchQuery({
            queryKey: ['llm_models'],
            queryFn: getLLMModels,
            staleTime: 20000,
        });
    }; 
    return { modelList: models, loadingModels };
};

export default useLLMModels;
