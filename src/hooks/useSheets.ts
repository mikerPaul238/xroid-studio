import SheetApi from '@src/common/commonApis/sheetApi';
import { Sheet } from '@src/types/qaDocTemplate';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

export const useSheets = () => {
    const queryClient = useQueryClient();
    const {
        data: sheets,
        isLoading,
        isFetching,
        error,
        refetch,
    } = useQuery({
        queryKey: ['sheets'],
        queryFn: SheetApi.getAll,
        initialData: () => {
            const cachedData = queryClient.getQueryData(['sheets']);
            if (cachedData) {
                return cachedData;
            }
            return undefined;
        },
        enabled: false, //disable fetch on mount
    });
    // console.log(isFetching)
    useEffect(() => {
        prefetchDefaultVoices().then();
    }, [queryClient]);

    // prefetch and call fetch after stale time 20s
    const prefetchDefaultVoices = async () => {
        await queryClient.prefetchQuery({
            queryKey: ['sheets'],
            queryFn: SheetApi.getAll,
            staleTime: 20000,
        });
    };

    //@ts-ignore
    const result = (sheets?.data?.sheets ?? []) as Sheet[];

    return { data: result, isLoading, refetch };
};

export default useSheets;
