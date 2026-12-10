# softmax

A fitness tracker for food and macros, lifts with progressive overload, body weight and steps.
Built with Expo (React Native) for iPhone first.

## What works in this version

- **Today**: calories left, protein/carbs/fat bars, steps (counted automatically by your iPhone), today's workout, and your weight trend.
- **Food**: log by meal, search the built-in foods and your own, quick add, and **barcode scanning**: it checks USDA FoodData Central first (manufacturer label data), then Open Food Facts.
- **Lifts**: weekly targets that only go up after you hit them. If you beat a target mid-week, it updates to what you did. After 3 weeks stuck on reps, the app suggests adding weight instead. Also has a weekly split by muscle group.
- **Weight**: weigh-ins, a 7-day rolling average chart, rate per week, and a weekly table with average and raw numbers.
- **Goals**: macros, step goal, steps per mile, kcal per step, a landmark for your step comparison, lb/kg.

Everything is saved on your phone. Nothing is sent anywhere except barcode lookups.

---

## Run it on your iPhone (first time, about 15 minutes)

You need a computer (Mac or Windows) and your iPhone on the **same Wi-Fi**.

### 1. Install the tools (one time)

1. **Node.js**: download the "LTS" version from https://nodejs.org and install it with the default options.
2. **Expo Go** on your iPhone, from the App Store.

### 2. Get the code onto your computer

On this repo's GitHub page, click the green **Code** button, then **Download ZIP**. Unzip it somewhere easy, like your Desktop.

### 3. Open a terminal in the project folder

- **Mac**: open the **Terminal** app, type `cd ` (with a space after it), drag the unzipped `softmax` folder into the Terminal window, and press Enter.
- **Windows**: open the unzipped `softmax` folder, right-click an empty spot inside it, and choose **Open in Terminal**.

### 4. Install the app's packages (one time, takes a few minutes)

Type this and press Enter:

```
npm run setup
```

Yellow "warn" messages are normal. Wait until it finishes and you can type again.

### 5. Start it

```
npx expo start
```

A QR code appears. Open your iPhone's **Camera** app, point it at the QR code, and tap the banner. The app opens in Expo Go.

When the iPhone asks, allow **Motion & Fitness** (for steps) and **Camera** (for barcodes).

To stop the app server, click the terminal and press `Ctrl + C`. Next time, you only need step 5.

---

## If something goes wrong

- **The QR code won't open, or it says it can't connect**: check that the phone and computer are on the same Wi-Fi. If they are, stop the server and run `npx expo start --tunnel` instead.
- **Expo Go says the project uses an unsupported SDK**: run `npx expo install expo@latest --fix`, then `npx expo start` again.
- **"npm is not recognized" / "command not found: npm"**: Node.js isn't installed, or the terminal was open before you installed it. Close the terminal and open a new one.
- **Steps stay at 0**: in iPhone Settings, go to Privacy & Security > Motion & Fitness and turn on Fitness Tracking and Expo Go. You can also type steps on the Today tab.

## Barcode lookups: using your own USDA key

Out of the box, the app uses USDA's public demo key, which allows about 30 scans an hour. To raise that to 1,000 an hour:

1. Get a free key at https://fdc.nal.usda.gov/api-key-signup
2. In the softmax folder, create a file named `.env` with one line: `EXPO_PUBLIC_USDA_KEY=paste-your-key-here`
3. Restart with `npx expo start`

`.env` never gets uploaded to GitHub.

## For developers

- `npm test` runs the tests for the app logic (overload rules, weekly rate, totals). It needs no install.
- `src/logic.ts` holds all the rules, with no React code. Screens live in `app/` (Expo Router).
- Steps come from `expo-sensors` Pedometer, which uses the iPhone's motion chip and works in Expo Go. Reading Apple Health directly (for example, steps from a watch) needs a development build and an Apple Developer account.

## Next up

- Accounts and cloud sync
- Apple Health integration
- AI logging (describe a meal or snap a photo); planned for a later phase
- Location features: meals near you that fit your macros, and real landmarks for steps
