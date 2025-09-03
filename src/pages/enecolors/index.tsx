import Enecolors from '@src/components/Enecolors/Enecolors';
import { NextSeo } from 'next-seo';

export default function Page() {
    return (
        <>
            <NextSeo title="エネカラー" />
            <Enecolors inEneColor={true} />;
        </>
    );
}
