"use client";

import { useState, useCallback } from 'react';
import { useCompass, useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Compass, Send } from 'lucide-react';

// ##################################################################
// # 1. 將下面的變數替換成您 Ngrok 產生的公開網址
// ##################################################################
const BACKEND_URL = 'https://YOUR_NGROK_URL_HERE.ngrok-free.app/api/update-heading';
// ##################################################################
// # 例如: const BACKEND_URL = 'https://1a2b-3c4d.ngrok-free.app/api/update-heading';
// ##################################################################


export function CompassCard() {
    const [heading, setHeading] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isActive, setIsActive] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const { toast } = useToast();

    const handleData = useCallback((newHeading: number) => {
        setHeading(newHeading);
    }, []);

    const handleError = useCallback((message: string) => {
        setError(message);
        toast({
            variant: "destructive",
            title: "羅盤錯誤",
            description: message,
        });
        setIsActive(false);
    }, [toast]);

    const { start, stop } = useCompass({
        onData: handleData,
        onError: handleError,
    });

    const handleToggle = () => {
        if (isActive) {
            stop();
            setIsActive(false);
        } else {
            setError(null);
            start();
            setIsActive(true);
        }
    };
    
    const sendDataToBackend = async () => {
        if (heading === null) {
            toast({
                variant: "destructive",
                title: "無法發送",
                description: "沒有可用的羅盤數據。",
            });
            return;
        }

        if (BACKEND_URL.includes('YOUR_NGROK_URL_HERE')) {
             toast({
                variant: "destructive",
                title: "設定錯誤",
                description: "請先修改 src/components/compass-card.tsx 中的 BACKEND_URL 變數。",
            });
            return;
        }

        setIsSending(true);
        try {
            const response = await fetch(BACKEND_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ heading: heading }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`網路回應不正確: ${errorText}`);
            }

            const result = await response.json();
            toast({
                title: "發送成功",
                description: `後端回應: ${result.message}`,
            });

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "無法連接到後端服務。";
            toast({
                variant: "destructive",
                title: "發送失敗",
                description: errorMessage,
            });
            console.error('發送到後端時發生錯誤:', error);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <Card className="w-full max-w-sm mx-auto shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20">
            <CardHeader className="text-center pb-4">
                <CardTitle className="font-headline text-3xl flex items-center justify-center gap-3 text-foreground">
                    <Compass className="text-primary h-8 w-8" />
                    羅盤角度
                </CardTitle>
                <CardDescription className="pt-2">將手機數據發送到您的電腦</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
                <div className="text-center bg-background/70 rounded-lg p-6 backdrop-blur-sm w-full">
                    <div className="font-mono text-6xl font-bold text-primary">
                        {heading !== null ? heading.toFixed(2) : '--.--'}
                    </div>
                    <div className="text-2xl font-headline text-foreground/80">°</div>
                </div>
                
                {error && <p className="text-destructive text-center text-sm">{error}</p>}
                
                <Button onClick={handleToggle} size="lg" className="w-full font-headline text-lg shadow-lg">
                    {isActive ? '停止讀取' : '開始讀取'}
                </Button>
                
                <Button onClick={sendDataToBackend} disabled={isSending || !isActive} size="lg" variant="secondary" className="w-full font-headline text-lg shadow-lg">
                    <Send className="mr-2 h-4 w-4" />
                    {isSending ? '發送中...' : '發送數據至電腦'}
                </Button>
            </CardContent>
        </Card>
    );
}
