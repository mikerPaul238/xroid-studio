import { FocusEvent } from 'react';

export const trimFormData = <T extends Record<string, any>>(data: T): T => {
    const trimmedData: Record<string, any> = {};

    Object.keys(data).forEach((key) => {
        const value = data[key];
        if (typeof value === 'string') {
            trimmedData[key] = value.trim();
        } else {
            trimmedData[key] = value;
        }
    });

    return trimmedData as T;
};

export const trimFieldOnBlur = (e: FocusEvent<HTMLInputElement, Element>) => {
    e.target.value = e.target.value.trim();
};
