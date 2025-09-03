export interface IPackage {
    id: string;
    createdAt: string;
    amount: number;
    appStoreProduct: string;
    cube: number;
    cubePlus: number;
    googleStoreProduct: string;
    isCampaign: boolean;
    isDeleted: boolean;
    isFree: boolean;
    label: string;
    stripe: { productId: string; priceId: string };
    updatedAt: string;
}
