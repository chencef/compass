# **App Name**: Compass Web Handler

## Core Features:

- Compass Class: Encapsulate compass logic into a reusable JavaScript class for handling device orientation events, permission requests (iOS 13+), and data standardization.
- Permission Handling: Automatically request device orientation permissions on iOS 13+ devices and gracefully handle permission denial scenarios.
- Data Normalization: Standardize compass heading data from different devices (iOS and Android) to provide a consistent 0-360 degree representation of the device's orientation relative to true north.
- Frequency Throttling: Implement a frequency throttling mechanism to limit the rate at which compass data is processed and transmitted, preventing server overload and excessive battery consumption.
- Start/Stop Control: Provide methods to start and stop the compass functionality, allowing users to control when device orientation data is actively being processed.
- Data Transmission: Establish interface with main HTML page through callbacks that run custom code with current data, like AJAX POST.

## Style Guidelines:

- Primary color: Strong blue (#2962FF), providing a dependable and tech-forward feeling for an app that gives directions
- Background color: Off-white (#F0F4FF), creates soft contrast so the blue really stands out
- Accent color: Sky blue (#5886FF), adds contrast to give an accessible experience
- Headline font: 'Space Grotesk', a sans-serif typeface that looks like something built with code and feels geometric and trustworthy
- Body font: 'Inter', a readable sans-serif typeface to put people at ease
- Use minimalist icons to represent UI controls (e.g. play, pause, refresh), in the same shade of blue as the main tone.
- Keep the layout clean and straightforward, ensuring easy access to core functionalities.