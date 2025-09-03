type SortOrder = 'asc' | 'desc';
type SortBy = 'createdAt' | 'updatedAt';

export const formatTime = (time: any) => {
    switch (typeof time) {
        case 'object':
            return new Date(time.seconds * 1000 + time.nanoseconds / 1_000_000);
        case 'number':
            return new Date(time);
        default:
            return null;
    }
};

export const sortDataByDate = (data: any, sortOrder: SortOrder = 'desc', sortBy: SortBy = 'createdAt') => {
    return data
        .map((value) => {
            const createdAt = value?.createdAt ? formatTime(value?.createdAt) : null;
            const updatedAt = value?.updatedAt ? formatTime(value?.updatedAt) : null;

            return {
                ...value,
                createdAt,
                updatedAt,
            };
        })
        .sort((a, b) => {
            const timeA = a[sortBy] ? a[sortBy].getTime() : 0;
            const timeB = b[sortBy] ? b[sortBy].getTime() : 0;
            return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
        });
};
