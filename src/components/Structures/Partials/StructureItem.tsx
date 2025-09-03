import React, { SetStateAction, useEffect, useMemo, useState } from 'react';
import { cloneDeep } from 'lodash';
import { useAtom } from 'jotai';
import { selectedStructureFolderAtom } from '@src/store/atom/selectedFolder.atom';
import { DataStructure } from '@src/types/types';
import { checkValidateStructures } from '@src/common/checkValidateStructures';
import EditorStructureModal from '@src/components/Structures/Modals/EditorStructureModal';
import { StructureValues } from '@src/types/structure';
import Link from 'next/link';
import MenuAction from '@src/components/Common/Partials/MenuAction';
import classNames from 'classnames';

type Props = {
    dataStructure: DataStructure;
    idValidate: string[];
    onCopy: (data: DataStructure) => void;
    onDelete: (data: DataStructure) => void;
    onReset: (data: DataStructure) => void;
    structureInChapter: DataStructure[];
    setListDataStructure: React.Dispatch<SetStateAction<DataStructure[]>>;
    draftSelectedStructures: DataStructure[];
    setDraftSelectedStructures: React.Dispatch<SetStateAction<DataStructure[]>>;
    inChapter?: boolean;
    inputRef?: any;
    onBlur?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    setIdValidate: React.Dispatch<SetStateAction<string[]>>;
};

function StructureItem({
    dataStructure,
    onCopy,
    onDelete,
    onReset,
    structureInChapter,
    setListDataStructure,
    inChapter,
    setIdValidate,
    draftSelectedStructures,
    setDraftSelectedStructures,
}: Props) {
    const [name, setName] = useState<string>('');
    const [selectedStructFolder] = useAtom(selectedStructureFolderAtom);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const showModal = (open: boolean) => {
        setIsModalOpen(open);
    };
    useEffect(() => {
        setName(dataStructure?.name);
    }, [dataStructure]);

    const onEdit = (value: StructureValues) => {
        showModal(false);
        const _structure = cloneDeep(structureInChapter);
        const idx = _structure.findIndex((item) => item.id === dataStructure?.id);
        if (idx === -1) return;
        _structure[idx].name = value.name;
        setListDataStructure(_structure);
        checkValidateStructures({ listDataStructure: _structure, setIdValidate });
    };

    const link = useMemo(() => {
        if (inChapter) return '#';
        else return `/structures/${selectedStructFolder?.id}/${dataStructure?.id}`;
    }, [inChapter, selectedStructFolder, dataStructure]);

    const handleChangeStructure = (dataStructure: DataStructure) => {
        setDraftSelectedStructures((prevDrafts) => {
            const index = prevDrafts.findIndex((item) => item.id === dataStructure.id);
            return index !== -1 ? prevDrafts.filter((_, i) => i !== index) : [...prevDrafts, dataStructure];
        });
    };

    const isActive = useMemo(() => {
        return draftSelectedStructures?.some((structure) => structure.id === dataStructure.id);
    }, [dataStructure.id, draftSelectedStructures]);

    return (
        <>
            <div
                onClick={inChapter ? () => handleChangeStructure(dataStructure) : null}
                className={classNames(
                    'cursor-pointer flex flex-col justify-between m-2 relative rounded-md w-[180px] h-[150px] p-6 group-item hover:text-blue-500',
                    {
                        'bg-blue-100': isActive,
                        'bg-white': !isActive && !inChapter,
                        'bg-[#F3F4F6]': !isActive && inChapter,
                    }
                )}
            >
                {!inChapter && (
                    <div
                        className="absolute top-0 right-0 h-10 mr-4 !cursor-pointer"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <MenuAction
                            onCopy={() => onCopy(dataStructure)}
                            onDelete={() => onDelete(dataStructure)}
                            onReset={() => onReset(dataStructure)}
                            onEdit={() => showModal(true)}
                        />
                    </div>
                )}
                <Link href={link} className="flex flex-col items-center">
                    <img src={'/icons/data-structure-icon.svg'} alt={'structure'} width={43} height={60} />
                    <span className="items-center font-bold line-clamp-2 mt-3 text-[14px]">{name}</span>
                </Link>
            </div>
            <EditorStructureModal open={isModalOpen} setOpen={showModal} onSubmit={onEdit} name={name} />
        </>
    );
}

export default StructureItem;
