export interface ISlide {
    id: string;
    title: string;
    presentationId: string;
    userId: string;
    image?: string;
    thumbOnly?: string;
    thumbSize?: string;
    playUrl?: string;
    createdAt: string;
    updatedAt: string;
}

export interface ISort {
    key: string;
    label: string;
}
