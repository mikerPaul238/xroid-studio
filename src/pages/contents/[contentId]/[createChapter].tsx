import CenterScenario from '@src/components/custom/chapter/contents/CenterScenario';
import HeaderScenario from '@src/components/custom/chapter/contents/HeaderTemplate';
import LeftScenario from '@src/components/custom/chapter/contents/LeftScenario';
import RightScenario from '@src/components/custom/chapter/contents/RightScenario';
import HistoryList from '@src/components/history/HistoryList';
import { useAllHistories } from '@src/hooks/useAllBlocks';
import useBlocks from '@src/hooks/useBlocks';
import useChapter from '@src/hooks/useChapterById';
import useContent from '@src/hooks/useContent';
import { useAppSelector } from '@src/redux/store';
import { isShowTabPanelAtom } from '@src/store/atom/isShowTabPanel';
import { showHistoryAtom } from '@src/store/atom/showHistory.atom';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import classNames from 'classnames';
import dayjs from 'dayjs';
import { useAtom, useAtomValue } from 'jotai';
import { NextSeo } from 'next-seo';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { VirtuosoHandle } from 'react-virtuoso';

type props = {};

function CreateChapter({}: props) {
    const router = useRouter();
    const chapterId = router.query.createChapter;
    const subFolderId = router.query.subFolder;
    const { chapter, setChapter, oldChapter } = useChapter(chapterId as string);
    const [loading, setLoading] = useState<boolean>(false);
    const [fixed, setFixed] = useState(false);
    const [showHistory] = useAtom(showHistoryAtom);
    const [userInfo] = useAtom(userAtomWithStorage);
    const { allBlocks, blocks, setBlocks, loading: loadingBlocks } = useBlocks(chapterId as string);
    const virtuosoRef = useRef<VirtuosoHandle | null>(null);
    const virtuosoHistoryRef = useRef<VirtuosoHandle | null>(null);
    const isShowTabPanel = useAtomValue(isShowTabPanelAtom);
    const [isFullFieldUroid, setIsFullFieldUroid] = useState(false);
    const isCreateRoid = chapter?.chapterType === 'createURoid';
    const { allHistories } = useAllHistories(chapterId as string);
    const contentId = router.query.contentId as string;
    const { content } = useContent(contentId);
    const studio = useAppSelector((state) => state.studioReducer.studio);

    useEffect(() => {
        if (content?.userId && studio?.id) {
            if (content?.userId !== studio?.id) {
                router.push('/contents');
            }
        }
    }, [content, studio, router]);

    useEffect(() => {
        const handleScroll = () => {
            const topHeight = document.getElementById('topContainer')?.offsetHeight;
            if (window.scrollY >= topHeight) {
                setFixed(true);
            } else {
                setFixed(false);
            }
        };
        window.addEventListener('scroll', handleScroll);
        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    const author = useMemo(() => userInfo?.authorName || 'Anonymous', [userInfo]);

    const histories = useMemo(
        () =>
            allHistories?.map((item) => ({
                date: dayjs.unix(item.createdAt).format('M月DD日、HH:mm'),
                author,
                blockIds: item.oldBlockIds,
            })),
        [allHistories, author]
    );

    return (
        <>
            <NextSeo title="コンテンツ" />
            <div className={classNames('text-black h-full overflow-y-auto mt-[-9px] ')}>
                {showHistory && (
                    <div className={'fixed right-5 top-[76px]'} style={{ zIndex: 100 }}>
                        <HistoryList
                            historyList={histories}
                            virtuosoHistoryRef={virtuosoHistoryRef}
                            allBlocks={allBlocks}
                            setBlocks={setBlocks}
                        />
                    </div>
                )}
                <div id={'topContainer'}>
                    <HeaderScenario
                        subFolderId={subFolderId}
                        chapter={chapter}
                        setChapter={setChapter}
                        loading={loading}
                        setLoading={setLoading}
                        oldChapter={oldChapter}
                        virtuosoRef={virtuosoRef}
                        setIsFullFieldUroid={setIsFullFieldUroid}
                    />
                </div>
                <div className={'pt-5 hidden [@media(min-width:3500px)]:grid gap-2 grid-cols-12'}>
                    <div className={'col-span-2 h-full bg-white w-full flex justify-center'}>
                        <LeftScenario
                            chapter={chapter}
                            setChapter={setChapter}
                            isFullFieldUroid={isFullFieldUroid}
                            virtuosoRef={virtuosoRef}
                            fixed={fixed}
                        />
                    </div>
                    <div
                        className={classNames('overflow-auto', {
                            'col-span-7': isShowTabPanel,
                            'col-span-9': !isShowTabPanel && !isCreateRoid,
                            'col-span-5': isCreateRoid && !isShowTabPanel,
                        })}
                    >
                        <CenterScenario
                            chapter={chapter}
                            loading={loadingBlocks}
                            blocks={blocks}
                            setBlocks={setBlocks}
                            virtuosoRef={virtuosoRef}
                        />
                    </div>
                    <div
                        className={classNames('h-full w-full', {
                            'col-span-3': isShowTabPanel,
                            'col-span-1': !isCreateRoid && !isShowTabPanel,
                            'col-span-5': isCreateRoid && !isShowTabPanel,
                        })}
                    >
                        <RightScenario fixed={fixed} virtuosoRef={virtuosoRef} />
                    </div>
                </div>

                <div
                    className={classNames(
                        `[@media(min-width:3500px)]:hidden transition-all flex justify-between items-stretch gap-x-3 overflow-hidden`
                    )}
                >
                    {
                        <div className={`bg-white flex w-60`}>
                            <LeftScenario
                                chapter={chapter}
                                setChapter={setChapter}
                                isFullFieldUroid={isFullFieldUroid}
                                virtuosoRef={virtuosoRef}
                                fixed={fixed}
                            />
                        </div>
                    }
                    <div className={`flex-1`}>
                        <CenterScenario
                            chapter={chapter}
                            loading={loadingBlocks}
                            blocks={blocks}
                            setBlocks={setBlocks}
                            virtuosoRef={virtuosoRef}
                        />
                    </div>
                    <div
                        className={classNames('transition-all', {
                            'w-[380px]': isShowTabPanel,
                            'w-[140px]': !isShowTabPanel,
                        })}
                    >
                        <RightScenario fixed={fixed} virtuosoRef={virtuosoRef} />
                    </div>
                </div>
            </div>
        </>
    );
}

export default CreateChapter;
