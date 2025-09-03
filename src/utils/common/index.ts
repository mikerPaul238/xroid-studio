import _ from 'lodash';

export const formatNumber = (number: number) => {
    if (!number) return 0;
    return _.toNumber(Math.floor(number)).toLocaleString();
};

export const formatNumberV1 = (number: number) => {
    if (!number) return 0;
    return _.toNumber(number).toLocaleString();
};

export const localeCompare = (a: any, b: any) => {
    const typeA = a || '';
    const typeB = b || '';
    return typeA.localeCompare(typeB);
};

export const sortDate = (date1: string, date2: string) => {
    const dateA = date1 ? new Date(date1).getTime() : Number.NEGATIVE_INFINITY;
    const dateB = date2 ? new Date(date2).getTime() : Number.NEGATIVE_INFINITY;
    return dateA - dateB;
};

export const findCommonElements = (array1: string[], array2: string[]) => {
    const setArray1 = new Set(array1);

    const commonElements = array2.filter((element) => setArray1.has(element));

    return commonElements;
};

export const truncateString = (str, length) => {
    if (str.length > length) {
        return str.slice(0, length) + '...';
    }
    return str;
};
