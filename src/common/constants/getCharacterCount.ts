export const getCharacterCount = (text: string, limit: number) => {
    return text ? text.length <= limit : true;
};
