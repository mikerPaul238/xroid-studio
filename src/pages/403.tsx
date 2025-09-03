import React from 'react';
import { Button, Result } from 'antd';
import { useRouter } from 'next/router';

export default function Custom403() {
    const router = useRouter();
    return (
        <>
            <Result
                status="403"
                title="403"
                subTitle="申し訳ありませんが、このページにアクセスする権限がありません。"
                extra={
                    <Button onClick={() => router.push('/contents')} type="primary">
                        ホーム
                    </Button>
                }
            />
        </>
    );
}
