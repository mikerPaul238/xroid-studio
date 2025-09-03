import {
    DefaultSpreadsSheetsWidgets,
    LayoutSpreadSheets,
    LinkSpreadsSheetsWidgets,
    SwapSpreadsheetsButton,
} from '@src/components/spreadsheets';
import { useState } from 'react';
import exelFolders from '@src/components/spreadsheets/json/excel-folders.json';
import useFolders from '@src/hooks/useFolders';
import { NextSeo } from 'next-seo';

function Spreadsheets(props) {
    const [alignment, setAlignment] = useState('left');
    useFolders();

    return (
        <>
            <NextSeo title="スプレッドシート" />
            <LayoutSpreadSheets>
                <div className="flex justify-end ">
                    <SwapSpreadsheetsButton setAlignment={setAlignment} alignment={alignment} />
                </div>
                <div className="flex justify-start mt-2 ">
                    {alignment === 'left' ? (
                        <DefaultSpreadsSheetsWidgets data={exelFolders} />
                    ) : (
                        <LinkSpreadsSheetsWidgets data={exelFolders} />
                    )}
                </div>
            </LayoutSpreadSheets>
        </>
    );
}

export default Spreadsheets;
