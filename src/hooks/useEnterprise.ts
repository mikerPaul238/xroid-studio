import useSWR from 'swr';
import { getEnterprise } from '@src/common/commonApis/enterPriseApis';

function useEnterprise(id) {
    const { data, error, isLoading, mutate } = useSWR(`${id}`, () => getEnterprise(id));

    return {
        enterpriseStore: data,
        isLoading,
        isError: error,
        mutate,
    };
}

export default useEnterprise;
