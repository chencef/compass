/**
 * Compass.js
 * A standalone module for retrieving device compass heading (0-360 degrees).
 * Supports iOS (webkitCompassHeading) and Android/other (deviceorientation absolute).
 * 
 * Usage:
 * const compass = new Compass({
 *   onData: (heading) => console.log('Heading:', heading),
 *   onError: (error) => console.error('Error:', error),
 *   frequency: 100 // optional, throttle updates in ms
 * });
 * 
 * // Trigger this on a user interaction (click/tap) for iOS permission
 * compass.start(); 
 * 
 * // Stop tracking
 * compass.stop();
 */

class Compass {
    constructor(config) {
        this.onData = config.onData || (() => {});
        this.onError = config.onError || (() => {});
        this.frequency = config.frequency || 500;
        
        this.isEnabled = false;
        this.lastEmitTime = 0;
        this.handleOrientationGlobal = null;
        this.screenAngle = 0;

        // Bind methods
        this.handleOrientation = this.handleOrientation.bind(this);
        this.handleScreenOrientation = this.handleScreenOrientation.bind(this);
        this.start = this.start.bind(this);
        this.stop = this.stop.bind(this);

        // Initialize screen angle
        this.handleScreenOrientation();
        if (window.screen && window.screen.orientation) {
            window.screen.orientation.addEventListener('change', this.handleScreenOrientation);
        } else {
            window.addEventListener('orientationchange', this.handleScreenOrientation);
        }
    }

    handleScreenOrientation() {
        if (window.screen && window.screen.orientation) {
            this.screenAngle = window.screen.orientation.angle || 0;
        } else {
            this.screenAngle = window.orientation || 0;
        }
    }

    handleOrientation(event) {
        const now = Date.now();
        if (now - this.lastEmitTime < this.frequency) {
            return;
        }

        let compassHeading = null;

        // iOS (Safari)
        if (event.webkitCompassHeading) {
            compassHeading = event.webkitCompassHeading;
             // iOS uses window.orientation logic differently sometimes, but usually webkitCompassHeading is "top of device"
             // However, to align with typical usage if the screen rotates, we might need adjustment.
             // Usually webkitCompassHeading is already correct relative to the device top, 
             // but UI rotation needs to handle the display. 
             // Let's stick to the raw value + screen compensation logic from the original code if needed.
             // The original code passed `screenAngle` for Android but seemingly relied on `webkitCompassHeading` directly for iOS.
             // We will follow the provided React logic: it added screenAngle for Android calculation.
             // Wait, `webkitCompassHeading` is magnetic north matching the top of the device. 
             // If the device is landscape, "top" is the side. 
             // We often add `window.orientation` to correct it if we want "top of the SCREEN" to be North.
             // But the original code only did `compassHeading = (360 - event.alpha + screenAngle) % 360;` for Android.
             // For iOS it just returned `webkitCompassHeading`. 
             // We will match the original behavior for fidelity.
        } 
        // Android / Standards
        else if (event.absolute && event.alpha !== null) {
            // formula: (360 - alpha + screenAngle) % 360
            compassHeading = (360 - event.alpha + this.screenAngle) % 360;
        }

        if (compassHeading !== null) {
            this.lastEmitTime = now;
            this.onData(compassHeading);
        } else if (!this.isEnabled) {
             // Retry or wait logic could go here, but we'll rely on the event firing.
        }
    }

    async start() {
        if (this.isEnabled) return;

        // Check for iOS 13+ permission requirements
        if (typeof DeviceOrientationEvent !== 'undefined' && 
            typeof DeviceOrientationEvent.requestPermission === 'function') {
            try {
                const response = await DeviceOrientationEvent.requestPermission();
                if (response === 'granted') {
                    window.addEventListener('deviceorientation', this.handleOrientation);
                    this.isEnabled = true;
                } else {
                    this.onError('使用者拒絕了羅盤權限');
                }
            } catch (error) {
                const message = error.message || String(error);
                if (!message.toLowerCase().includes('cancellation')) { // Ignore user cancellation if they just tapped out
                    this.onError('權限請求發生錯誤: ' + message);
                }
            }
        } else {
            // Android or non-permission iOS
            let listenerAdded = false;

            if ('ondeviceorientationabsolute' in window) {
                window.addEventListener('deviceorientationabsolute', this.handleOrientation);
                listenerAdded = true;
            } else if ('ondeviceorientation' in window) {
                window.addEventListener('deviceorientation', this.handleOrientation);
                listenerAdded = true;
            }

            if (listenerAdded) {
                this.isEnabled = true;
            } else {
                this.onError('您的瀏覽器不支援裝置方向感應器');
            }
        }
    }

    stop() {
        if (!this.isEnabled) return;

        window.removeEventListener('deviceorientationabsolute', this.handleOrientation);
        window.removeEventListener('deviceorientation', this.handleOrientation);
        
        this.isEnabled = false;
        this.lastEmitTime = 0;
    }
}

// Export for module systems or global for script tag
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Compass;
} else {
    window.Compass = Compass;
}
