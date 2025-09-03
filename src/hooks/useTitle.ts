import { useEffect, useState } from 'react';

export const useTitle = () => {
    const [title, setTitle] = useState('Xroid Studio β');
    useEffect(() => {
        switch (process.env.NEXT_PUBLIC_APP_ENV) {
            case 'production':
                setTitle('Xroid Studio β');
                break;
            case 'stg':
                setTitle('[stg] Xroid Studio β');
                break;
            case 'development':
                setTitle('[dev] Xroid Studio β');
                break;
            default:
                setTitle('Xroid Studio β');
        }
    }, []);
    return title;
};
