import axios from 'axios';
import { SLIDE_URL } from '@src/auth/urls';

interface Params {
    presentationId: string;
    thumbOnly?: 'yes' | 'no';
    thumbSize?: 's' | 'm' | 'l';
}

const getAll = async () => {
    const res = await axios.get(`${SLIDE_URL}`);
    return res?.data?.data;
};

const create = async (data: Params) => {
    return await axios.post(`${SLIDE_URL}/create`, data);
};

const remove = async (id: string) => {
    return await axios.delete(`${SLIDE_URL}/delete/${id}`);
};

const getThumbByPresentationId = async (id: string, thumbSize = 'm') => {
    const res = await axios.get(
        `${SLIDE_URL}/load-google-first-thumbnail?presentationId=` + id + '&thumbSize=' + thumbSize
    );
    return res.data.data;
};

const getThumbById = async (presentationId: string, pageObjectId: string, thumbSize = 'm', thumbOnly = 'yes') => {
    const res = await axios.get(
        `${SLIDE_URL}/load-google-thumbnail?presentationId=` +
            presentationId +
            '&pageObjectId=' +
            pageObjectId +
            '&thumbSize=' +
            thumbSize +
            '&thumbOnly=' +
            thumbOnly
    );
    return res.data.data;
};

const getUrlsThumbnail = async (presentationId: string, thumbSize = 'm') => {
    const res = await axios.get(
        `${SLIDE_URL}/load-google-all-thumbnail?presentationId=` + presentationId + '&thumbSize=' + thumbSize
    );
    return res.data.data;
};

const SlideApi = {
    getAll,
    create,
    remove,
    getThumbByPresentationId,
    getThumbById,
    getUrlsThumbnail,
};

export default SlideApi;
