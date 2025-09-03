import React, { useEffect, useMemo, useState } from 'react';
import { CssTextField } from '@src/components/custom/CssTextField';
import { DocItem, QaDocTemplate } from '@src/types/qaDocTemplate';
import DocumentUploadList from '@src/components/Associate/Partials/DocumentUploadList';
import AssociateService from '@src/common/commonApis/asscociateAIApi';
import { toast } from 'react-toastify';
import isURL from 'validator/lib/isURL';
import { LlmModel, Model } from '@src/types/types';
import { fetchEmbedVideo } from '@src/common/constants/fetchEmbedVideo';
import getTitleFromUrl from '../../../../common/getTitleFromUrl';
import { Modal, Tag } from 'antd';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { CheckCircleOutlined } from '@ant-design/icons';
import { getLLMModels } from '@src/common/commonApis/llmModelsApi';

type props = {
    userId?: string;
    item?: QaDocTemplate;
    openModal: boolean;
    setOpenModel: React.Dispatch<React.SetStateAction<boolean>>;
    index?: number;
    isUpdate?: boolean;
    refresh?: () => void;
};

function OpenAIGPTModal({ openModal, setOpenModel, item, userId, index, isUpdate = false, refresh }: props) {
    const regExp =
        /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const [files, setFiles] = useState<DocItem[]>([]);
    const [urls, setUrls] = useState<DocItem[]>([]);
    const [youtubeLinks, setYoutubeLinks] = useState<DocItem[]>([]);
    const [qaData, setQaData] = useState<QaDocTemplate>(null);
    const [googleDocs, setGoogleDocs] = useState<DocItem[]>([]);
    const [googleSlides, setGoogleSlides] = useState<DocItem[]>([]);
    const [googleSheets, setGoogleSheets] = useState<DocItem[]>([]);
    const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
    const [embeddingList, setEmbeddingList] = useState<LlmModel []>([]);

    const checkLength =
        files?.length +
        urls?.length +
        youtubeLinks?.length +
        googleDocs?.length +
        googleSlides?.length +
        googleSheets?.length;
    const [youtubeName, setYoutubeName] = useState<string>('');
    const [titleFromUrl, setTitleFromUrl] = useState<string>('');

    const fetchEmbedding = async () => {
        await getLLMModels({ isEmbedding: true }).then((data) => {
            setEmbeddingList((data?.models as any) || []);
        });
    };

    useEffect(() => {
        fetchEmbedding();
    }, []);

    useEffect(() => {
        setQaData(item);
    }, [item]);

    useEffect(() => {
        if (urls[0]?.url) {
            const getTitle = async () => {
                const title = await getTitleFromUrl(urls[0]?.url);
                setTitleFromUrl(title);
            };
            getTitle();
        }
    }, [urls?.[0]?.url]);

    useEffect(() => {
        const getYoutubeName = async () => {
            if (youtubeLinks?.length) {
                const match = youtubeLinks[0]?.url.match(regExp);
                if (!match) return;
                const videoId = match[1];
                try {
                    const response = await fetchEmbedVideo(videoId, 'snippet');
                    const dataPreview = response.items[0].snippet;
                    setYoutubeName(dataPreview?.title);
                } catch (e) {}
            }
        };
        getYoutubeName();
    }, [youtubeLinks]);

    useEffect(() => {
        if (item?.gs_docs?.length) {
            setFiles(item?.gs_docs);
        }
        if (item?.urls?.length) {
            setUrls(item?.urls);
        }
        if (item?.ytlinks?.length) {
            setYoutubeLinks(item?.ytlinks);
        }
        if (item?.gdoc_ids?.length) {
            setGoogleDocs(item?.gdoc_ids);
        }
        if (item?.presentation_ids?.length) {
            setGoogleSlides(item?.presentation_ids);
        }
        if (item?.spreadsheet_ids?.length) {
            setGoogleSheets(item?.spreadsheet_ids);
        }
    }, [item?.gs_docs, item?.urls, item?.ytlinks, item?.gdoc_ids, item?.presentation_ids, item?.spreadsheet_ids]);

    const handleSelectVersion = (e, model: Model) => {
        e.preventDefault();
        e.stopPropagation();
        setQaData({ ...qaData, modelId: model?.id, model: model?.name + ' ' + '(' + model?.context + ')' });
    };

    const regexDoc = /\/document\/d\/([^/]+)\//;
    const regexSheet = /\/spreadsheets\/d\/([^/]+)\//;
    const regexSlide = /\/presentation\/d\/([^/]+)\//;

    const checkErrorLink = (doc: DocItem) => {
        if (!doc?.url) return true;
        const url = doc?.url.trim();
        switch (doc.type) {
            case 'link':
                return !isURL(doc?.url.trim());
            case 'youtube':
                return !regExp.test(doc?.url.trim());
            case 'googleDoc':
                const match = url.match(regexDoc);
                return !match?.[1];
            case 'googleSheet':
                const matchSheet = url.match(regexSheet);
                return !matchSheet?.[1];
            case 'googleSlide':
                const matchSlide = url.match(regexSlide);
                return !matchSlide?.[1];
            default:
                break;
        }
    };

    const handleSubmit = async () => {
        const checkErrUrls = urls?.every((item) => isURL(item?.url.trim()));
        const checkErrYoutubeLinks = youtubeLinks?.every((item) => regExp.test(item?.url.trim()));
        const listDocs = [
            ...(files ?? []),
            ...(urls ?? []),
            ...(youtubeLinks ?? []),
            ...(googleDocs ?? []),
            ...(googleSlides ?? []),
            ...(googleSheets ?? []),
        ].flat();
        const checkEmptyString = listDocs?.find((d) => d?.url === '');
        const checkGoogleDocs = googleDocs?.every((g) => g.url.match(regexDoc)?.[1]);
        const checkGoogleSlides = googleSlides?.every((g) => g.url.match(regexSlide)?.[1]);
        const checkGoogleSheets = googleSheets?.every((g) => g.url.match(regexSheet)?.[1]);
        if (!checkErrUrls) {
            toast.error('URLが不正です。');
            return;
        }
        if (!checkErrYoutubeLinks) {
            toast.error('YoutubeのURLが不正です。');
            return;
        }
        if (!qaData?.title && !titleValue()) {
            toast.error('タイトルを入力してください。');
            return;
        }
        if (!qaData?.modelId) {
            toast.error('バージョンを選択してください。');
            return;
        }
        if (!checkLength) {
            toast.error('少なくとも1つのドキュメントを追加してください。');
            return;
        }
        if (checkEmptyString) {
            toast.error('すべての情報を入力してください。');
            return;
        }
        if (!checkGoogleDocs) {
            toast.error('ドキュメントのURLが不正です。');
            return;
        }
        if (!checkGoogleSlides) {
            toast.error('スライドのURLが不正です。');
            return;
        }
        if (!checkGoogleSheets) {
            toast.error('スプレッドシートのURLが不正です。');
            return;
        }
        const sameQaData = {
            title: qaData?.title ?? titleValue(),
            modelId: qaData?.modelId,
            urls: urls,
            ytlinks: youtubeLinks,
            gs_docs: files,
            spreadsheet_ids: googleSheets,
            presentation_ids: googleSlides,
            gdoc_ids: googleDocs,
        };
        const data = {
            ...sameQaData,
            index: index || 0,
        };
        const updateData = {
            ...sameQaData,
            id: item?.id,
            index: item?.index || 0,
            userId: userId,
        };
        setConfirmLoading(true);
        try {
            if (!isUpdate) {
                await AssociateService.create(data);
                if (refresh) refresh();
                toast.success('作成に成功しました。');
            } else {
                await AssociateService.update(updateData, item?.id);
                if (refresh) refresh();
                toast.success('更新に成功しました。');
            }
        } catch (e) {
            if (isUpdate) toast.error('更新に失敗しました。');
            toast.error('作成に失敗しました。');
        } finally {
            setOpenModel(false);
            setFiles([]);
            setUrls([]);
            setYoutubeLinks([]);
            setGoogleDocs([]);
            setGoogleSlides([]);
            setGoogleSheets([]);
            setQaData(null);
            setTitleFromUrl('');
            setYoutubeName('');
            setConfirmLoading(false);
        }
    };

    const handleCloseModal = () => {
        if (item) {
            setQaData(qaData);
            setFiles(qaData?.gs_docs);
            setUrls(qaData?.urls);
            setYoutubeLinks(qaData?.ytlinks);
            setGoogleDocs(qaData?.gdoc_ids);
            setGoogleSlides(qaData?.presentation_ids);
            setGoogleSheets(qaData?.spreadsheet_ids);
        } else {
            setQaData(null);
            setFiles([]);
            setUrls([]);
            setYoutubeLinks([]);
            setGoogleDocs([]);
            setGoogleSlides([]);
            setGoogleSheets([]);
            setYoutubeName('');
            setTitleFromUrl('');
        }
        setOpenModel(false);
    };

    function titleValue() {
        if (!checkLength || qaData?.title) return;
        if (qaData?.id) return qaData.title;
        if (files?.length) return files[0]?.name;
        if (urls?.length) return titleFromUrl;
        if (youtubeName) return youtubeName;
    }

    return (
        <Modal
            title="OpenAI GPT"
            open={openModal}
            centered
            onOk={handleSubmit}
            onCancel={handleCloseModal}
            className="modal-custom-delete"
            confirmLoading={confirmLoading}
            width={700}
        >
            <div className="flex flex-col gap-3 pl-3">
                <div>
                    <FieldTitle name="タイトル" required />
                    <CssTextField
                        onChange={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setQaData({ ...qaData, title: e.target.value });
                        }}
                        value={qaData?.title ?? titleValue()}
                        className="w-full"
                        size="small"
                        placeholder="タイトルを入力してください。"
                    />
                </div>

                <div>
                    <FieldTitle name="バージョン" required />
                    <div className="flex justify-between mt-2 content-stretch items-center">
                        <div className="flex items-center flex-wrap gap-y-2">
                            {embeddingList?.length > 0 &&
                                embeddingList.map((model: any, index: any) => (
                                    <Tag
                                        key={index}
                                        onClick={(e) => handleSelectVersion(e, model)}
                                        icon={qaData?.modelId == model?.id ? <CheckCircleOutlined /> : ''}
                                        color={qaData?.modelId == model?.id ? 'success' : 'default'}
                                        className="p-1 px-2 cursor-pointer"
                                    >
                                        {model?.model}
                                    </Tag>
                                ))}
                        </div>
                    </div>
                </div>
                <DocumentUploadList
                    userId={userId}
                    checkErrorLink={checkErrorLink}
                    files={files}
                    setFiles={setFiles}
                    urls={urls}
                    setUrls={setUrls}
                    youtubeLinks={youtubeLinks}
                    setYoutubeLinks={setYoutubeLinks}
                    googleDocs={googleDocs}
                    setGoogleDocs={setGoogleDocs}
                    googleSlides={googleSlides}
                    setGoogleSlides={setGoogleSlides}
                    googleSheets={googleSheets}
                    setGoogleSheets={setGoogleSheets}
                />
            </div>
        </Modal>
    );
}

export default React.memo(OpenAIGPTModal);
