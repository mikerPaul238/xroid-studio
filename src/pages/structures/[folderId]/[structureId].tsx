import { useRouter } from 'next/router';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import IconButton from '@mui/material/IconButton';
import { StructureDetail } from '@src/components/Structures/StructureDetail';
import { useEffect, useMemo, useState } from 'react';
import { getDataStructure } from '@src/common/commonApis/dataStructure';
import { isEqual, sortBy } from 'lodash';
import { handleSubmitStructures } from '@src/common/handleSubmitStructures';
import { checkValidateStructures } from '@src/common/checkValidateStructures';
import CircularProgress from '@mui/material/CircularProgress';
import { useListDataStructure } from '@src/hooks/useListDataStructure';
import { useAtom } from 'jotai';
import { listDataStructureNoSnapAtom } from '@src/store/atom/listDataStructureNoSnapAtom';
import { listDataStructureOldAtom } from '@src/store/atom/listDataStructureOld.atom';
import { Button } from '@mui/material';

const StructureDetailPage = () => {
    const router = useRouter();
    const structureId = router.query.structureId as string;
    const folderId = router.query.folderId as string;
    const [listDataStructure, setListDataStructure] = useAtom(listDataStructureNoSnapAtom);
    const [listDataStructureOld, setListDataStructureOld] = useAtom(listDataStructureOldAtom);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const selectedStructure = listDataStructure?.find((item) => item.id === structureId);

    useListDataStructure();
    const isActionSave = useMemo(() => {
        return !isEqual(listDataStructureOld, listDataStructure);
    }, [listDataStructure, listDataStructureOld]);

    const onSave = async () => {
        if (listDataStructureOld === null) return;
        if (isEqual(listDataStructureOld, listDataStructure)) return;
        handleSubmitStructures({
            setIsLoading,
            listDataStructureOld,
            getListDataStructure,
            listDataStructure,
            checkValidate: () => checkValidateStructures({ listDataStructure }),
            selectedStructFolderId: folderId,
        });
    };

    const getListDataStructure = async () => {
        setIsLoading(true);
        try {
            let data = await getDataStructure(folderId);
            let dataSort = sortBy(data?.dataStructures, ['index'], ['asc']);
            setListDataStructure(dataSort);
            setListDataStructureOld(dataSort);
        } catch (err) {
            console.log(err);
        } finally {
            setIsLoading(false);
        }
    };
    return (
        <div className={'px-8 py-6'}>
            <div className="flex items-center justify-between">
                <div className={'flex items-center'}>
                    <IconButton
                        onClick={() => {
                            router.push('/structures');
                        }}
                    >
                        <ArrowBackIosNewIcon fontSize={'small'} />
                    </IconButton>
                    <div className={'font-bold'}>{selectedStructure?.name ?? ''}</div>
                </div>
                <span className="text-sm">{selectedStructure?.items.length || 0} 件</span>
            </div>
            {listDataStructure !== null && (
                <StructureDetail
                    listDataStructure={listDataStructure}
                    setListDataStructure={setListDataStructure}
                    isActionSave={isActionSave}
                    onSave={onSave}
                />
            )}
            {isLoading && (
                <div className={'text-center mt-3'}>
                    <CircularProgress />
                </div>
            )}
        </div>
    );
};

export default StructureDetailPage;
