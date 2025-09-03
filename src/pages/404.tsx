import React from 'react';
import { Button, Result } from 'antd';
import { useRouter } from 'next/router';

export default function Custom404() {
    const router = useRouter();
    return (
        <>
            <Result
                status="404"
                title="404"
                subTitle="アクセスしようとしたページが見つかりません。"
                extra={
                    <Button onClick={() => router.push('/contents')} type="primary">
                        ホーム
                    </Button>
                }
            />
        </>
    );
}
