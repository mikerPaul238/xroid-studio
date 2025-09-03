import axios from 'axios';

interface UploadImageParams {
    url: string;
    folderId: string;
}

const uploadImage = async ({ folderId, url }: UploadImageParams) => {
    await axios.post(`/v2/images/create`, {
        url,
        folderId,
        mediaType: 'image',
    });
};

const uploadVideo = async ({ folderId, url }: UploadImageParams) => {
    await axios.post(`/v2/images/create`, {
        url,
        folderId,
        mediaType: 'video',
    });
};

const MediaApi = {
    uploadImage,
    uploadVideo,
};

export default MediaApi;
