import axios from 'axios';
import { SHEET_URL } from '@src/auth/urls';

interface Params {
    spreadsheetId: string;
}

const getFirstCol = async (data: Params) => {
    const res = await axios.post(`${SHEET_URL}/first-column`, data);
    return res?.data?.data;
};

const create = async (data: Params) => {
    return await axios.post(`${SHEET_URL}/create`, data);
};

const remove = async (id: string) => {
    return await axios.delete(`${SHEET_URL}/delete/${id}`);
};

const getAll = async () => {
    const { data } = await axios.get(`${SHEET_URL}`);
    return data;
};

const getData = async (id: string, range: string) => {
    const { data } = await axios.post(`${SHEET_URL}/data`, {
        spreadsheetId: id,
        range,
    });

    return data?.data;
};

const SheetApi = {
    getAll,
    getFirstCol,
    create,
    remove,
    getData,
};

export default SheetApi;
