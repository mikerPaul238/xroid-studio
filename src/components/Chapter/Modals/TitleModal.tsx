import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import { IconButton, TextField } from '@mui/material';
import { convertInputNumber } from '@src/common/convertNumber';
import Search from '@src/components/custom/Search';
import { useFolder } from '@src/hooks/useFolders';
import { Content, ListFoldersProps } from '@src/types/content';
import { Folder } from '@src/types/folders';
import { Chapter } from '@src/types/types';
import { useRouter } from 'next/router';
import React from 'react';

interface Props {
    chapter: Chapter;
    selectedFolder: Folder;
    content: Content;
    moveToFolder: Folder;
    onSearch: (item: any) => void;
    chapterIndex?: number;
    onChangeChapterIndex?: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    error?: boolean;
    disable?: boolean;
    onBack?: () => void;
    listFolders?: ListFoldersProps[];
    selectedContent?: Content;
    inputRef?: any;
}

export function TitleModal({
    chapter,
    selectedFolder,
    content,
    moveToFolder,
    onSearch,
    error = false,
    chapterIndex,
    onChangeChapterIndex,
    disable = false,
    listFolders = [],
    selectedContent,
    inputRef,
    onBack = () => {},
}: Props) {
    const {
        query: { subFolder },
    } = useRouter();
    const { folder } = useFolder(subFolder as string);
    return (
        <div className={'flex flex-col w-full'}>
            <div className={'text-xl truncate max-w-fit'}>
                <span className={'font-normal'}>
                    {' '}
                    {`${chapter?.isBanner ? ' 移動のバナー :' : ' 移動のチャプター :'}`}{' '}
                </span>
                <span className={''}>{chapter?.title || chapter?.bannerTitle}</span>
            </div>
            <div className={'text-base my-1 truncate flex'}>
                <div className={'font-normal pr-2'}>現在の位置 :</div>
                <div className={'truncate max-w-[200px] pr-2'}>{selectedFolder.name}</div>
                {folder && <div className={'truncate max-w-[200px] pr-2'}>{' / ' + folder?.name}</div>}
                <div className={'truncate max-w-[200px]'}>{' / ' + content?.title}</div>
            </div>
            <div className={'text-base flex mt-1 truncate'}>
                <div className={'font-normal max-w-fit'}>
                    {`${!disable ? 'フォルダーに移動 : ' : 'コンテンツーに移動 : '} `}
                </div>
                <div className={'max-w-[250px] pl-2 truncate'}>
                    {listFolders.map((it) => (
                        <>
                            <span key={it.id} className={''}>
                                {' '}
                                {it?.name}{' '}
                            </span>
                            <span className={'font-normal'}>/</span>
                        </>
                    ))}
                    {moveToFolder?.name ? <span className={''}> {moveToFolder?.name} </span> : ''}
                    {selectedContent?.title ? <span className={'font-normal'}> {selectedContent?.title} </span> : ''}
                </div>
            </div>
            <div className={'flex mb-2 text-base justify-between'}>
                <span className={`font-normal my-auto ${disable ? '' : 'text-gray-400'}`}>
                    {`${chapter?.isBanner ? 'バナーの希望位置 :' : ' チャプターの希望位置  :'}`}{' '}
                </span>
                <TextField
                    type={'number'}
                    disabled={!disable}
                    error={error}
                    inputProps={{ min: 1 }}
                    placeholder={'希望位置'}
                    id={'numberIndex'}
                    inputRef={inputRef}
                    value={convertInputNumber(chapterIndex)}
                    variant={'outlined'}
                    size={'small'}
                    className={'ml-2 w-[40%]'}
                    onChange={(event) => {
                        onChangeChapterIndex(event);
                    }}
                />
            </div>
            <div className={'flex -mb-2 justify-between'}>
                <div className={'text-sm -mb-1 font-normal my-auto flex'}>
                    {disable && (
                        <IconButton onClick={onBack}>
                            <ArrowBackIosNewIcon fontSize={'small'} color={'primary'} />
                        </IconButton>
                    )}
                    <div className={'m-auto'}>{!disable ? 'フォルダーのリスト' : 'コンテンツのリスト'}</div>
                </div>
                <Search onSearch={(item) => onSearch(item)} />
            </div>
        </div>
    );
}
