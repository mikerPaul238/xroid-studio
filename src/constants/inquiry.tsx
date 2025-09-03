/**
 * お問い合わせタイプ
 */
export const INQUIRY_TYPES = [
    {
        label: '選択してください',
        value: '',
    },
    {
        label: 'エネカラーについて',
        value: '1',
    },
    {
        label: '研修・講座',
        value: '2',
    },
    {
        label: '会員システム',
        value: '3',
    },
    {
        label: 'ご購入・お支払い',
        value: '3',
    },
    {
        label: 'その他',
        value: '4',
    },
];

export const getInquiryType = (type: string | number) => {
    const result = INQUIRY_TYPES.find((item) => item.value == type);
    return result ? result.label : '';
};
