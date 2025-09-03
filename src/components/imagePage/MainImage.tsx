import { useImageList } from '@src/components/imagePage/hooks';
import LinearProgress from '@mui/material/LinearProgress';
import { Button } from '@mui/material';
import AddIcon from '@src/common/data/svgData/add-icon.svg';
import AddSubFolderDialog from '@src/components/Home/Modals/AddSubFolderDialog';
import FolderIcon from '@src/common/data/svgData/folder-open-icon.svg';
import dayjs from 'dayjs';
import ActionSubFolder from '@src/components/Home/Partials/ActionSubFolder';
import ImageCustom from '@src/components/custom/ImageCustom';
import { PreviewImageModal } from '@src/components/imagePage/widgets';
import SideBarRight from '@src/components/Layout/Sidebar/SideBarRight';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAtom } from 'jotai';
import { imageFoldersAtom } from '@src/store/atom/folders.atom';
import { selectedImageFolderAtom } from '@src/store/atom/selectedFolder.atom';
import { Folder } from '@src/types/folders';
import LoadingButton from '@mui/lab/LoadingButton';
import { handleUploadFile } from '@src/common/uploadImage/handleUploadFile';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import ReactPlayer from 'react-player';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { Image } from '@src/types/types';
import { ImageAtom } from '@src/store/atom/listImages';
import DeleteConfirmModal from '../Common/Modals/DeleteConfirmModal';
import MediaApi from '@src/common/commonApis/MediaApi';

type MainImageProps = {
    subImageFolders?: Folder[];
    isSubFolder?: boolean;
    folderId?: string;
    isNotPage?: boolean;
    isOnlyImage?: boolean;
    handleSelectImage?: (item: ImageAtom) => void;
    selectedImageInDialog?: ImageAtom;
    setIsSubFolder?: React.Dispatch<React.SetStateAction<boolean>>;
    setFolderId?: React.Dispatch<React.SetStateAction<string>>;
};

interface ImageWithPlay extends Image {
    isPlaying: boolean;
}

const MainImage = ({
    subImageFolders,
    isSubFolder = false,
    folderId = '',
    isNotPage = false,
    isOnlyImage = false,
    handleSelectImage,
    selectedImageInDialog,
    setIsSubFolder,
    setFolderId,
}: MainImageProps) => {
    const router = useRouter();
    const {
        query: { id },
    } = router;
    const [imageFolders, setImageFolders] = useAtom(imageFoldersAtom);
    const [selectedImageFolder, setSelectedImageFolder] = useAtom(selectedImageFolderAtom);
    const [open, setOpen] = useState(false);
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const [newLists, setNewLists] = useState<ImageWithPlay[]>([]);
    const {
        handleChangeImage,
        handleClosePreview,
        handleCloseDeleteModal,
        handleDeleteImage,
        handleDelete,
        handleModalDelete,
        uploadImage,
        isloading,
        setIsloading,
        img,
        isOpen,
        selectedImage,
        listImages,
        loading,
        listVideos,
    } = useImageList({ folderId: folderId });
    const [loadingBtn, setLoadingBtn] = useState<boolean>(false);
    const handleUploadIVideo = async (event) => {
        setLoadingBtn(true);
        if (!event.target.files[0]) return;
        const url = await handleUploadFile(event.target.files[0], userInfo?.id, 'videos');
        try {
            await MediaApi.uploadVideo({
                url,
                folderId: folderId || selectedImageFolder.id,
            });
        } catch (e) {
            console.log(e);
        } finally {
            setLoadingBtn(false);
        }
    };

    useEffect(() => {
        if (listVideos?.length > 0) {
            const _newLists = listVideos?.map((item) => {
                return {
                    ...item,
                    isPlaying: false,
                };
            });
            setNewLists(_newLists);
        }
    }, [listVideos]);
    const handlePlay = (video) => {
        const _newLists = newLists?.map((item) => {
            return {
                ...item,
                isPlaying: item.id === video.id ? !item.isPlaying : false,
            };
        });
        setNewLists(_newLists);
    };

    const handleClickSubFolder = (folder) => {
        if (isNotPage && folder?.id) {
            setIsSubFolder(true);
            setFolderId(folder.id);
            return;
        }
        router.push(`/images/subFolder/${folder.id}`);
    };

    const hanldleClickBackFolder = () => {
        if (isNotPage) {
            setIsSubFolder(false);
            setFolderId('');
            return;
        }
        router.push(`/images`);
    };

    return (
        <div className={`${!isNotPage && 'flex flex-col justify-between px-0'} w-full inline-flex px-2`}>
            <div className="w-full p-10 relative tablet:pr-[110px]">
                {isSubFolder && (
                    <div className={'mb-8'}>
                        <Button variant="contained" onClick={hanldleClickBackFolder}>
                            戻る
                        </Button>
                    </div>
                )}
                {!isSubFolder && (
                    <div className={'mb-8'}>
                        <Button
                            variant="text"
                            className="flex items-center gap-3 mb-3 -ml-1.5 text-[#9B9B9B] normal-case"
                            onClick={() => setOpen(true)}
                            disabled={isNotPage}
                        >
                            フォルダ
                            {!isNotPage && (
                                <span className="w-5 h-5 bg-[#1976D2] rounded-full">
                                    <AddIcon />
                                </span>
                            )}
                        </Button>
                        {open && (
                            <AddSubFolderDialog
                                open={open}
                                setOpen={setOpen}
                                isSubFolder={true}
                                parentId={selectedImageFolder?.id}
                                setFolders={setImageFolders}
                                folderType={'image'}
                            />
                        )}
                        {subImageFolders?.length > 0 ? (
                            <div className="flex flex-col gap-4">
                                <div className="overflow-y-auto max-h-[160px] w-full">
                                    <table className="w-full">
                                        <thead>
                                            <tr>
                                                <th className="text-start">名前</th>
                                                <th className="text-center">作成日</th>
                                                {!isNotPage && <th className="text-end">編集</th>}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {subImageFolders?.length > 0 &&
                                                subImageFolders.map((item) => {
                                                    return (
                                                        <tr key={item.id}>
                                                            <th>
                                                                <Button
                                                                    onClick={() => handleClickSubFolder(item)}
                                                                    className="flex items-center justify-start gap-3 text-black"
                                                                >
                                                                    <FolderIcon fill="gray" width={20} height={20} />
                                                                    {item.name}
                                                                </Button>
                                                            </th>
                                                            <td className="text-center">
                                                                {dayjs(item.updatedAt).format('DD/MM/YYYY')}
                                                            </td>
                                                            {!isNotPage && (
                                                                <td className="text-end">
                                                                    <ActionSubFolder
                                                                        subFolder={item}
                                                                        folderType={'image'}
                                                                    />
                                                                </td>
                                                            )}
                                                        </tr>
                                                    );
                                                })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            <div
                                className={`flex items-center w-full bg-white rounded-md justify-center text-black h-12 font-semibold mb-4`}
                            >
                                フォルダがございません。
                            </div>
                        )}
                    </div>
                )}
                {isloading && !isOpen.modalPreview && <LinearProgress />}
                {!isNotPage && (
                    <div className={'flex gap-4'}>
                        <Button
                            disabled={isloading}
                            variant="contained"
                            component="label"
                            className={'mb-8'}
                            startIcon={<img src={'/images/addImageIcon.svg'} alt={''} />}
                        >
                            画像追加
                            <input onChange={handleChangeImage} hidden accept="image/*" multiple type="file" />
                        </Button>
                        <LoadingButton
                            loading={loadingBtn}
                            className={'h-9'}
                            disabled={isloading}
                            variant={'contained'}
                            aria-label="upload video"
                            component="label"
                            startIcon={<img src={'/icons/content/white_video_icon.svg'} alt={'video'} />}
                        >
                            動画追加
                            <input
                                id={`upload-image`}
                                hidden
                                accept="video/*"
                                type="file"
                                onChange={(event) => handleUploadIVideo(event)}
                            />
                        </LoadingButton>
                    </div>
                )}
                <div className={'text-black pb-5 font-bold'}>画像</div>
                <div className="relative grid grid-cols-2 gap-6 tablet:grid-cols-4 laptop:grid-cols-5 desktop:grid-cols-8">
                    {listImages?.length > 0 ? (
                        listImages?.map((img) => {
                            return (
                                <ImageCustom
                                    className={`!w-[110px] !h-[110px] rounded-lg ${
                                        selectedImageInDialog?.id === img?.id && 'border-2 border-solid border-blue-600'
                                    }`}
                                    img={img}
                                    src={img.url}
                                    key={img.id}
                                    isShowAddButton={false}
                                    handleDelete={() => handleModalDelete(img)}
                                    isNotPage={isNotPage}
                                    handleSelectImage={handleSelectImage}
                                />
                            );
                        })
                    ) : (
                        <div className="absolute flex items-center justify-center w-full h-12 font-semibold text-black bg-white rounded-md">
                            画像がございません。
                        </div>
                    )}
                </div>
                {!isNotPage && (
                    <>
                        <div className={'text-black py-5 font-bold'}>ビデオ</div>
                        <div className={'flex gap-4 flex-wrap items-end'}>
                            {newLists?.map((video) => {
                                    if (video.folderId !== selectedImageFolder?.id && video.folderId !== folderId)
                                        return null;
                                    return (
                                        <div key={video.id} className={'relative group/item bg-black'}>
                                            <ReactPlayer
                                                url={video.url}
                                                onPlay={() => handlePlay(video)}
                                                width={'200px'}
                                                height={'120px'}
                                                playing={video.isPlaying}
                                                controls={true}
                                            />
                                            <button onClick={() => handleModalDelete(video)} className="absolute top-0 right-0 text-white border-none rounded-full outline-none opacity-0 cursor-pointer bg-black/50 group-hover/item:opacity-100">
                                                <DeleteForeverIcon />
                                            </button>
                                        </div>
                                    );
                                })}
                        </div>
                    </>
                )}
                {!isOnlyImage && (
                    <PreviewImageModal
                        handleDeleteImage={handleDeleteImage}
                        selectedImage={selectedImage}
                        isOpen={isOpen.modalPreview}
                        handleClose={handleClosePreview}
                        handleChangeImage={handleChangeImage}
                        uploadImage={uploadImage}
                        isloading={isloading}
                        setIsloading={setIsloading}
                    />
                )}
                {isOpen?.modalDelete && (
                    <DeleteConfirmModal
                        title="この画像を削除してもよろしいですか？"
                        open={isOpen.modalDelete}
                        onClose={handleCloseDeleteModal}
                        onSubmit={handleDelete}
                    />
                )}
            </div>
            <div className={`${!isNotPage && 'hidden tablet:flex fixed right-0 top-0 pt-[64px] h-full'}`}>
                <SideBarRight
                    folders={imageFolders}
                    selectedFolder={selectedImageFolder}
                    setSelectedFolder={setSelectedImageFolder}
                    setFolders={setImageFolders}
                    folderType={'image'}
                    isNotPage={isNotPage}
                />
            </div>
        </div>
    );
};

export default MainImage;
