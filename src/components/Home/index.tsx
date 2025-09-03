import ArrowDown from '@src/common/data/svgData/arrow-down-icon.svg';
import ArrowUp from '@src/common/data/svgData/arrow-up-icon.svg';
import Layout1 from '@src/common/data/svgData/layout-icon-1.svg';
import Layout2 from '@src/common/data/svgData/layout-icon-2.svg';
import ButtonGroupCustom from '@src/components/ButtonCustom';
import LayoutList from '@src/components/Home/ContentLayout/LayoutList';
import LayoutGrid from '@src/components/Home/ContentLayout/LayoutGrid';
import SideBarRight from '@src/components/Layout/Sidebar/SideBarRight';
import React, { useEffect, useMemo, useState } from 'react';
import { useAtom } from 'jotai';
import { selectedFolderAtom } from '@src/store/atom/selectedFolder.atom';
import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { db } from '@src/configs/firebase';
import { getCountContent } from '@src/common/firebase/contentRef';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import useFolders from '@src/hooks/useFolders';
import { foldersAtom } from '@src/store/atom/folders.atom';
import { layoutAtomWithStorage } from '@src/store/atom/layout.atom';
import { arrangeAtomWithStorage } from '@src/store/atom/arrange.atom';
import { useRouter } from 'next/router';
import { sortDataByDate } from '@src/common/sortDataByDate';

type Props = {};
function HomePage({}: Props) {
    const router = useRouter();
    const [arrange, setArrange] = useAtom(arrangeAtomWithStorage);
    const [layout, setLayout] = useAtom(layoutAtomWithStorage);
    const [pageSize, setPageSize] = useState(8);
    const [contents, setContents] = useState(null);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(false);
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const userId = userInfo?.id;
    const [countContent, setCountContent] = useState(0);
    const [folders, setFolders] = useAtom(foldersAtom);
    const [selectedFolder, setSelectedFolder] = useAtom(selectedFolderAtom);
    const [subFolder, setSubFolder] = useState([]);
    const [folder, setFolder] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [count, setCount] = useState(0);
    const [tempData, setTempData] = useState(null);

    useFolders();

    useEffect(() => {
        if (layout === 2) {
            setPageSize(18);
        } else {
            setPageSize(8);
        }
    }, [layout]);

    const getArraySlice = (array: any, batchSize: number, batchNumber: number) => {
        let start = (batchNumber - 1) * batchSize;
        let end = start + batchSize;
        return array.slice(start, end);
    };

    useEffect(() => {
        if (!folders?.length || !selectedFolder?.id) return;
        const result = folders?.filter((folder) => folder.parentId === selectedFolder.id);
        setSubFolder(result);
    }, [folders, selectedFolder?.id]);

    useEffect(() => {
        if (folder) {
            if (!userInfo?.id) return;
            setLoading(true);
            const firstContent = query(
                collection(db, 'contents'),
                where('userId', '==', userId),
                where('isDeleted', '==', false),
                where('folderId', '==', folder),
                orderBy('updatedAt', arrange === 1 ? 'desc' : 'asc')
            );
            const unsubscribe = onSnapshot(firstContent, (documents) => {
                const _contents = [];
                documents.forEach((document) => {
                    _contents.push({
                        id: document.id,
                        ...document.data(),
                    });
                });
                getCountContent(userId, folder).then((res) => {
                    setCountContent(res);
                });
                let sort = arrange === 1 ? 'desc' : 'asc';
                // @ts-ignore
                let _data = sortDataByDate(_contents, sort, 'updatedAt');
                let displayData = getArraySlice(_data, pageSize, 1);
                setTempData(_data);
                setContents(displayData);
                setLoading(false);
                setCount(1);
            });
            return () => unsubscribe();
        } else {
            if (!userInfo?.id || !selectedFolder.id) return;
            setLoading(true);
            const firstContent = query(
                collection(db, 'contents'),
                where('userId', '==', userId),
                where('isDeleted', '==', false),
                where('folderId', '==', selectedFolder.id),
                orderBy('updatedAt', arrange === 1 ? 'desc' : 'asc')
            );
            const unsubscribe = onSnapshot(firstContent, (documents) => {
                const _contents = [];
                documents.forEach((document) => {
                    _contents.push({
                        id: document.id,
                        ...document.data(),
                    });
                });
                getCountContent(userId, selectedFolder.id).then((res) => {
                    setCountContent(res);
                });
                let sort = arrange === 1 ? 'desc' : 'asc';
                // @ts-ignore
                let _data = sortDataByDate(_contents, sort, 'updatedAt');
                let displayData = getArraySlice(_data, pageSize, 1);
                setTempData(_data);
                setContents(displayData);
                setLoading(false);
                setCount(1);
            });
            return () => unsubscribe();
        }
    }, [userInfo?.id, selectedFolder.id, pageSize, arrange, folder]);

    const loadMoreData = () => {
        setCount((prevCount) => {
            const newCount = prevCount + 1;
            let displayData = getArraySlice(tempData, pageSize, newCount);
            if (displayData.length > 0) {
                setContents((prevContents) => [...prevContents, ...displayData]);
            }
            setIsLoading(false);
            return newCount;
        });
    };

    const buttonArrange = [
        {
            checkActive: arrange,
            button: <ArrowDown fill={`${arrange === 2 ? 'gray' : 'white'}`} />,
            onClick: () => {
                setArrange(1);
            },
        },
        {
            checkActive: arrange,
            button: <ArrowUp fill={`${arrange === 1 ? 'gray' : 'white'}`} />,
            onClick: () => {
                setArrange(2);
            },
        },
    ];

    const buttonLayout = [
        {
            checkActive: layout,
            button: <Layout1 fill={`${layout === 2 ? 'gray' : 'white'}`} />,
            onClick: () => {
                setLayout(1);
                // setPageSize(4)
            },
        },
        {
            checkActive: layout,
            button: <Layout2 fill={`${layout === 1 ? 'gray' : 'white'}`} />,
            onClick: () => {
                setLayout(2);
                // setPageSize(18)
            },
        },
    ];

    useEffect(() => {
        if (router.query.folder) {
            handleChangeFolder(router.query.folder);

            const { folder, ...restQuery } = router.query;
            const newUrl = {
                pathname: router.pathname,
                query: restQuery,
            };
            router.replace(newUrl, undefined, { shallow: true });
        }
    }, [router.query]);

    const handleChangeFolder = (id: string | string[]) => {
        setFolder(id);
        setPage(0);
    };

    return (
        <div className="flex-1 flex justify-between min-h-[100%]">
            <div className="home flex flex-col w-full p-7 tablet:mr-[70px] min-h-[100%]">
                <div className="flex flex-col min-h-[100%]">
                    <div className="w-full">
                        <div className="flex justify-end gap-5">
                            <ButtonGroupCustom
                                className="bg-gray-200"
                                activeClass="bg-x-blue"
                                buttonProps={buttonArrange}
                            />
                            <ButtonGroupCustom
                                className="bg-gray-200"
                                activeClass="bg-x-blue"
                                buttonProps={buttonLayout}
                            />
                        </div>
                    </div>
                    <div className="h-full">
                        {layout === 1 ? (
                            <LayoutList
                                onLoading={setIsLoading}
                                isLoading={isLoading}
                                folder={folder}
                                onLoadMoreData={loadMoreData}
                                onChangeFolder={handleChangeFolder}
                                parentId={folder || selectedFolder?.id}
                                isSubFolder={folder}
                                subFolders={subFolder}
                                page={page}
                                setPage={setPage}
                                data={contents}
                                countContent={countContent}
                                pageSize={pageSize}
                                loading={loading}
                            />
                        ) : (
                            <LayoutGrid
                                onLoading={setIsLoading}
                                isLoading={isLoading}
                                folder={folder}
                                onLoadMoreData={loadMoreData}
                                onChangeFolder={handleChangeFolder}
                                parentId={folder || selectedFolder?.id}
                                isSubFolder={folder}
                                subFolders={subFolder}
                                page={page}
                                setPage={setPage}
                                data={contents}
                                countContent={countContent}
                                pageSize={pageSize}
                                loading={loading}
                            />
                        )}
                    </div>
                </div>
            </div>
            <div className="hidden tablet:flex fixed right-0 top-0 pt-[64px] h-full">
                <SideBarRight
                    folders={folders}
                    setFolders={setFolders}
                    selectedFolder={selectedFolder}
                    setSelectedFolder={setSelectedFolder}
                    folderType={'content'}
                />
            </div>
        </div>
    );
}

export default HomePage;
