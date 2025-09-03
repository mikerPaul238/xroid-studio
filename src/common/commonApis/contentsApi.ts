import axios from 'axios';
import { Content } from '@src/types/content';
import { CONTENTS } from '@src/auth/urls';

const createContent = async (data: Content) => {
    await axios.post(`${CONTENTS}/create`, data);
};
const updateContent = async (data: Content) => {
    await axios.post(`${CONTENTS}/update`, data);
};
const deleteContent = async (id: string) => {
    await axios.post(`${CONTENTS}/delete`, { contentId: id });
};
const copyContent = async (id: string) => {
    await axios.post(`${CONTENTS}/duplicate`, { contentId: id });
};
const getContentById = async (id) => {
    const res = await axios.get(`${CONTENTS}/` + id);
    return res.data.data;
};

type indexData = {
    contentId: string;
    index: number;
};
export type Data = {
    indexData: indexData[];
};

const updateIndexContent = async (data: Data) => {
    return await axios.post(`${CONTENTS}/update-index`, data);
};

export { createContent, updateContent, deleteContent, getContentById, copyContent, updateIndexContent };
