import React from 'react';
import { Button, Result } from 'antd';
import { useRouter } from 'next/router';

export default function Custom500() {
    const router = useRouter();
    return (
        <>
            <Result
                status="500"
                title="500"
                subTitle="システムエラーが発生しました。"
                extra={
                    <Button onClick={() => router.push('/contents')} type="primary">
                        ホーム
                    </Button>
                }
            />
        </>
    );
}
