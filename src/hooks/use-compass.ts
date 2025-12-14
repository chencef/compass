"use client";

import { useRef, useCallback, useEffect, useState } from 'react';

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
    const [screenAngle, setScreenAngle] = useState(0);

    // Keep refs updated with the latest callbacks
    useEffect(() => {
        onDataRef.current = onData;
        onErrorRef.current = onError;
    }, [onData, onError]);

    // Handle screen orientation changes to adjust the compass heading accordingly.
    useEffect(() => {
        const handleScreenOrientation = () => {
            // screen.orientation.angle gives the angle of the screen from its natural orientation.
            setScreenAngle(window.screen?.orientation?.angle || 0);
        };
        
        if (window.screen?.orientation) {
            window.screen.orientation.addEventListener('change', handleScreenOrientation);
            handleScreenOrientation(); // Get initial angle
        }

        return () => {
            if (window.screen?.orientation) {
                window.screen.orientation.removeEventListener('change', handleScreenOrientation);
            }
        };
    }, []);
    
    const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
        const now = Date.now();
        if (now - lastEmitTime.current < frequency) {
            return;
        }

        let compassHeading: number | null = null;

        // For iOS devices (Safari) - provides a direct compass reading.
        if ((event as any).webkitCompassHeading) {
            compassHeading = (event as any).webkitCompassHeading;
        } 
        // For Android/other devices with absolute orientation data.
        else if (event.absolute && event.alpha !== null) {
            // The `alpha` value is the rotation around the Z-axis, reported in degrees (0-360).
            // It's 0 when the top of the device points North.
            // The value increases as the device is rotated counter-clockwise.
            // Compass heading increases clockwise, so we subtract from 360.
            // We then add the screen angle to compensate for the device's rotation.
            compassHeading = (360 - event.alpha + screenAngle) % 360;
        }

        if (compassHeading !== null) {
            lastEmitTime.current = now;
            onDataRef.current(compassHeading); // Return raw value
        } else if (!isEnabled.current) {
            // If we're not getting a heading and we just started, it might be an unsupported browser.
            // But we give it a moment before concluding that.
            setTimeout(() => {
                if (!isEnabled.current) {
                    onErrorRef.current("您的瀏覽器可能不支援或未提供準確的羅盤數據。");
                }
            }, 1000);
        }
    }, [frequency, screenAngle]);

    const start = useCallback(async () => {
        if (isEnabled.current) return;
        
        handleOrientationGlobal = handleOrientation;

        // For iOS 13+ which requires explicit permission from the user.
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
                const message = error instanceof Error ? error.message : String(error);
                // Don't show generic cancellation errors.
                if (!message.toLowerCase().includes('cancellation')) {
                    onErrorRef.current("權限請求發生錯誤: " + message);
                }
            }
        } else {
            let listenerAdded = false;
             // For Android or older iOS, prefer 'deviceorientationabsolute' if available,
             // as it provides orientation data with respect to the Earth's frame of reference.
            if ('ondeviceorientationabsolute' in window) {
                window.addEventListener('deviceorientationabsolute', handleOrientationGlobal);
                listenerAdded = true;
            } else if ('ondeviceorientation' in window) {
                window.addEventListener('deviceorientation', handleOrientationGlobal);
                listenerAdded = true;
            } 
            
            if (listenerAdded) {
                isEnabled.current = true;
            } else {
                onErrorRef.current("您的瀏覽器不支援裝置方向感應器");
            }
        }
    }, [handleOrientation]);
    
    const stop = useCallback(() => {
        if (!isEnabled.current || !handleOrientationGlobal) return;
        
        // Remove listeners from both possible events to be safe.
        window.removeEventListener('deviceorientationabsolute', handleOrientationGlobal);
        window.removeEventListener('deviceorientation', handleOrientationGlobal);
        
        isEnabled.current = false;
        handleOrientationGlobal = null;
        lastEmitTime.current = 0; // Reset timer
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stop();
        };
    }, [stop]);

    return { start, stop };
}
