# MasjidConnect Android App

A React Native / Expo mobile prototype for mosque prayer times and community announcements.

## Included screens
1. Home dashboard
2. Prayer times
3. Announcements
4. Community
5. Events
6. Ramadan guide
7. Donations
8. Profile and preferences
9. Contact
10. Jummah information
11. More / navigation hub

## Requirements
- Node.js and npm
- Expo Go on an Android phone, or Android Studio emulator
- Internet access for package installation

## Run on Windows
1. Extract `MasjidConnect_Android_App.zip`.
2. Open the extracted `MasjidConnect_Android_App` folder in VS Code.
3. Open Terminal > New Terminal. If the terminal is not working, use Command Prompt and change directory to this folder.
4. Run:

   ```cmd
   npm install
   npx expo start
   ```

5. Scan the QR code using Expo Go on your Android phone.

If using Windows Command Prompt, you can run `npm.cmd install` and `npx.cmd expo start`.

## Design
Luxury refined Islamic-inspired visual direction: deep emerald, sage, warm ivory and subtle champagne accents.

## Important prototype notes
- Prayer and Iqamah times shown in the app are sample demonstration values, not an official 2027 timetable. Replace them with mosque-approved times before deployment.
- Jummah schedule is demonstration content.
- Donation, contact and notification actions are front-end demonstrations only. No payment is processed and no message is sent.
- Event interest is stored only in the running app session.
- This project uses local React state and does not yet include a backend, authentication, push notification service or database.

## Technology
- Expo SDK 52
- React Native 0.76.5
- React 18.3.1
- JavaScript
