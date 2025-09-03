import Link from 'next/link';
import { ROIDEMIA_URL } from '.';
import { CubeHistory } from '@src/types/types';

export const CUBE_TRANSACTION_TYPE = {
    purchaseChapter: 'purchaseChapter',
    purchaseAllChapter: 'purchaseAllChapter',
    creatorPayment: 'creatorPayment',
    userPayment: 'userPayment',
    giveCube: 'giveCube',
    receiveCube: 'receiveCube',
    createPayment: 'createPayment',
    stripeCharge: 'stripeCharge',
    donor: 'donor',
    recipient: 'recipient',
    embeded: 'embeded',
};

export const PROVIDER_TYPE = {
    andom: 'andom',
    kuden: 'kuden',
};

export const getTransactionLabel = (type: string) => {
    switch (type) {
        case CUBE_TRANSACTION_TYPE.purchaseChapter:
            return '購入章';
        case CUBE_TRANSACTION_TYPE.purchaseAllChapter:
            return '購入全章';
        case CUBE_TRANSACTION_TYPE.creatorPayment:
            return 'クリエイター払い';
        case CUBE_TRANSACTION_TYPE.userPayment:
            return 'ユーザー払い';
        case CUBE_TRANSACTION_TYPE.giveCube:
            return 'キューブを与える';
        case CUBE_TRANSACTION_TYPE.receiveCube:
            return '受信キューブ';
        case CUBE_TRANSACTION_TYPE.createPayment:
            return '初回限定プレゼント';
        case CUBE_TRANSACTION_TYPE.stripeCharge:
            return 'チャージ';
        case CUBE_TRANSACTION_TYPE.donor:
        case CUBE_TRANSACTION_TYPE.recipient:
            return '寄付する';
        case CUBE_TRANSACTION_TYPE.embeded:
            return '埋め込み';
        default:
            return '';
    }
};

export const getProviderLabel = (type: string) => {
    switch (type) {
        case PROVIDER_TYPE.kuden:
            return 'エンタープライズ';
        case PROVIDER_TYPE.andom:
            return 'システム';
        default:
            return '';
    }
};

export const getTransactionMessage = (record: any, enterprise?: boolean) => {
    switch (record.type) {
        case CUBE_TRANSACTION_TYPE.purchaseChapter:
            return (
                <>
                    「
                    <Link
                        target="_blank"
                        className="text-blue-700"
                        href={`${ROIDEMIA_URL}/u/${record?.studio?.studioId ? record?.studio?.studioId : record?.authorId}/c/${record?.contentId}/s/${record?.chapterId}`}
                    >
                        {record?.chapter?.title}
                    </Link>
                    」 で章を購入しました
                </>
            );
        case CUBE_TRANSACTION_TYPE.purchaseAllChapter:
            return (
                <>
                    「
                    <Link
                        target="_blank"
                        className="text-blue-700"
                        href={`${ROIDEMIA_URL}/u/${record?.studio?.studioId ? record?.studio?.studioId : record?.authorId}/c/${record?.contentId}`}
                    >
                        {record?.chapter?.title}
                    </Link>
                    」 でコンテンツを購入しました
                </>
            );
        case CUBE_TRANSACTION_TYPE.creatorPayment:
        case CUBE_TRANSACTION_TYPE.userPayment:
            return (
                <>
                    「
                    <Link target="_blank" className="text-blue-700" href={getURL(record)}>
                        {record?.chapter?.title}
                    </Link>
                    」でAI料金として支払いしました
                </>
            );
        case CUBE_TRANSACTION_TYPE.embeded:
            return (
                <>
                    「
                    <Link target="_blank" className="text-blue-700" href={getURLEmbed(record)}>
                        {record?.chapter?.title}
                    </Link>
                    」でAI料金として支払いしました
                </>
            );
        case CUBE_TRANSACTION_TYPE.giveCube:
        case CUBE_TRANSACTION_TYPE.receiveCube:
            return '手動で追加しました';
        case CUBE_TRANSACTION_TYPE.createPayment:
        case CUBE_TRANSACTION_TYPE.stripeCharge:
            return (
                <>
                    {record?.memo && (
                        <div>
                            <span className="text-blue-700">{record?.memo}</span>
                            を購入しました
                        </div>
                    )}
                </>
            );
        case CUBE_TRANSACTION_TYPE.donor:
            return (
                <>
                    「
                    <Link
                        target="_blank"
                        className="text-blue-700"
                        href={`${ROIDEMIA_URL}/u/${record?.studio?.studioId ? record?.studio?.studioId : record?.authorId}/c/${record?.contentId}/s/${record?.chapterId}`}
                    >
                        {record?.chapter?.title}
                    </Link>
                    」 チャプターに寄付しました
                </>
            );
        case CUBE_TRANSACTION_TYPE.recipient:
            return (
                <>
                    「
                    <Link
                        target="_blank"
                        className="text-blue-700"
                        href={`${ROIDEMIA_URL}/u/${record?.studio?.studioId ? record?.studio?.studioId : record?.authorId}/c/${record?.contentId}/s/${record?.chapterId}`}
                    >
                        {record?.chapter?.title}
                    </Link>
                    」ャプターからの寄付を受け取る
                </>
            );
        default:
            return '';
    }
};

const getURL = (record: CubeHistory) => {
    if (record.provider == PROVIDER_TYPE.kuden) {
        return `${ROIDEMIA_URL}/e/kuden/embed?content_id=${record?.contentId}&chapter_id=${record?.chapterId}&username=${record?.studio.authorName}&uid=${record?.studio.id}`;
    } else {
        return `${ROIDEMIA_URL}/u/${record?.studio?.studioId ? record?.studio?.studioId : record?.authorId}/c/${record?.contentId}/s/${record?.chapterId}`;
    }
};

const getURLEmbed = (record: CubeHistory) => {
    return `${ROIDEMIA_URL}/u/${record?.studio?.studioId ? record?.studio?.studioId : record?.authorId}/embed?content_id=${record?.contentId}&chapter_id=${record?.chapterId}`;
};
