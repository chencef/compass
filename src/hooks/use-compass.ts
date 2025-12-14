"use client";

import { useRef, useCallback, useEffect } from 'react';

type CompassConfig = {
    onData: (heading: number) => void;
    onError: (message: string) => void;
    frequency?: number;
};

// This function needs to be outside the hook to be used in removeEventListener.
let handleOrientationGlobal: ((event: DeviceOrientationEvent) => void) | null = null;

export function useCompass({ onData, onError, frequency = 500 }: CompassConfig) {
    const isEnabled = useRef(false);
    const lastEmitTime = useRef(0);
    const onDataRef = useRef(onData);
    const onErrorRef = useRef(onError);

    // Keep refs updated with the latest callbacks
    useEffect(() => {
        onDataRef.current = onData;
        onErrorRef.current = onError;
    }, [onData, onError]);
    
    const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
        const now = Date.now();
        if (now - lastEmitTime.current < frequency) {
            return;
        }

        let compassHeading: number | null = null;

        // For iOS devices
        if ((event as any).webkitCompassHeading) {
            compassHeading = (event as any).webkitCompassHeading;
        } 
        // For Android/other devices
        else if (event.alpha !== null) {
            compassHeading = event.absolute ? 360 - event.alpha : null;
        }

        if (compassHeading !== null) {
            // Normalize to 0-360
            compassHeading = (compassHeading + 360) % 360;
            lastEmitTime.current = now;
            onDataRef.current(Math.round(compassHeading));
        }
    }, [frequency]);

    const start = useCallback(async () => {
        if (isEnabled.current) return;
        
        handleOrientationGlobal = handleOrientation;

        // For iOS 13+
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
            try {
                const response = await (DeviceOrientationEvent as any).requestPermission();
                if (response === 'granted') {
                    window.addEventListener('deviceorientation', handleOrientationGlobal);
                    isEnabled.current = true;
                } else {
                    onErrorRef.current("使用者拒絕了羅盤權限");
                }
            } catch (error) {
                onErrorRef.current("權限請求發生錯誤: " + (error instanceof Error ? error.message : String(error)));
            }
        } else {
             // For Android or older iOS
            if ('ondeviceorientationabsolute' in window) {
                window.addEventListener('deviceorientationabsolute', handleOrientationGlobal);
            } else {
                window.addEventListener('deviceorientation', handleOrientationGlobal);
            }
            isEnabled.current = true;
        }
    }, [handleOrientation]);
    
    const stop = useCallback(() => {
        if (!isEnabled.current || !handleOrientationGlobal) return;
        
        window.removeEventListener('deviceorientationabsolute', handleOrientationGlobal);
        window.removeEventListener('deviceorientation', handleOrientationGlobal);
        isEnabled.current = false;
        handleOrientationGlobal = null;
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stop();
        };
    }, [stop]);

    return { start, stop };
}
