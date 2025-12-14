"use client";

import { useState, useCallback } from 'react';
import { useCompass } from '@/hooks/use-compass';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Compass } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

export function CompassCard() {
    const [heading, setHeading] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isActive, setIsActive] = useState(false);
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
        frequency: 100, // Update more frequently for smoother display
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

    return (
        <Card className="w-full max-w-sm mx-auto shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20">
            <CardHeader className="text-center pb-4">
                <CardTitle className="font-headline text-3xl flex items-center justify-center gap-3 text-foreground">
                    <Compass className="text-primary h-8 w-8" />
                    羅盤角度
                </CardTitle>
                <CardDescription className="pt-2">目前讀取到的裝置方向</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-8">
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
            </CardContent>
        </Card>
    );
}
