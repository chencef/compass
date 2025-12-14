"use client";

import { useState, useCallback } from 'react';
import { useCompass } from '@/hooks/use-compass';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Compass, Navigation } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

export function CompassCard() {
    const [heading, setHeading] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isActive, setIsActive] = useState(false);
    const { toast } = useToast();

    const handleData = useCallback((newHeading: number) => {
        setHeading(newHeading);
        // This simulates sending data to a server as requested
        console.log("正在上傳數據到後端:", newHeading);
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
        frequency: 1000,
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
                    Web 指北針
                </CardTitle>
                <CardDescription className="pt-2">將手機平放以獲得最佳效果</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-8">
                <div className="relative w-64 h-64 rounded-full border-[6px] border-primary/20 bg-background/50 flex items-center justify-center shadow-inner">
                    {/* Compass markings */}
                    <span className="absolute top-2 text-xl font-bold font-headline text-primary">N</span>
                    <span className="absolute bottom-2 text-xl font-bold font-headline text-muted-foreground">S</span>
                    <span className="absolute left-3 text-xl font-bold font-headline text-muted-foreground">W</span>
                    <span className="absolute right-3 text-xl font-bold font-headline text-muted-foreground">E</span>
                    
                    <div className="absolute w-full h-full">
                         <div
                            className="absolute top-1/2 left-1/2 w-1 h-1/2 bg-primary/80 origin-bottom transition-transform duration-500 ease-in-out"
                            style={{ transform: `translateX(-50%) rotate(${heading || 0}deg)` }}
                        >
                            <div className="absolute -top-6 -left-2.5">
                                <Navigation
                                    className="text-primary"
                                    size={28}
                                    fill="currentColor"
                                />
                            </div>
                        </div>
                    </div>
                    
                    <div className="z-10 text-center bg-background/70 rounded-full p-4 backdrop-blur-sm">
                        <div className="font-headline text-6xl font-bold text-primary">
                            {heading !== null ? heading : '--'}
                        </div>
                        <div className="text-2xl font-headline text-foreground/80">°</div>
                    </div>
                </div>
                
                {error && <p className="text-destructive text-center text-sm">{error}</p>}
                
                <Button onClick={handleToggle} size="lg" className="w-full font-headline text-lg shadow-lg">
                    {isActive ? '停止羅盤' : '開啟羅盤'}
                </Button>
            </CardContent>
        </Card>
    );
}
