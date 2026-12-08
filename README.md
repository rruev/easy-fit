# Easy Fit

### Training manager for planning your workouts and scheduling them through the week

## Download

Android app: [EasyFit.apk](https://github.com/rruev/easy-fit/releases/latest)

### How to download and install

1. Open the [releases page](https://github.com/rruev/easy-fit/releases/latest) on your Android phone.
2. Under **Assets**, tap `EasyFit.apk` to download it. If the file is a `.zip`, unzip it first.
3. Open the downloaded file. You can find it in the notification or in the **Downloads** folder.
4. If the phone says it can't install apps from this source, tap **Settings** and turn on **Allow from this source** for the browser or the file manager you used. Then go back and tap **Install**.
5. Tap **Open** and register an account or log in.

The app works on Android only. If Play Protect shows a warning, choose **Install anyway**. The app isn't published in the Play Store, so this is normal.

Create your own exercises and workouts, organize them in categories, and schedule them on the days of the week. The app shows what is planned for today and lets you move workouts between days with drag and drop.

# User Access & Permissions

### Guest (Not Authenticated)

* Access to the Login and Register screens only.

### Authenticated User

* Access to the three main tabs - **Schedule**, **Workouts** and **Profile**.
* Access to the Workout Details, Add/Edit Workout, Exercise library, Exercise form and Add Workout (to the schedule) screens.
* Users can create, edit and delete their own exercises, workouts and categories.
* Users can add workouts to their schedule, move them between days, mark them as completed and remove them from the schedule.
* Users can change their profile photo, log out and delete their account.

# Authentication & Session Handling

### Authentication Flow

* Authentication uses two JWT tokens: a short-lived **access token** (15 minutes) and a **refresh token** (30 days).
* On app start the app shows a loading screen until `UserContext` finishes restoring the session. The refresh token is read from the secure storage and sent to `POST /auth/refresh`.
* If the server accepts it, the user is logged in. Otherwise the user goes to the Login screen.
* After a successful login or registration the server returns the user, an access token and a refresh token. The refresh token is saved in secure storage and the access token is kept in memory.
* Every request sends the access token in the `Authorization: Bearer` header.
* When a request fails with `401`, the API client refreshes the session and repeats the original request. 
* On every refresh the server issues a new refresh token and the old one is replaced in the storage.
* On logout the refresh token is removed from the secure storage, the access token is removed from memory and the user state is cleared. 

### Session Persistence

* The refresh token is the only thing stored on the device. It is saved with `expo-secure-store`.
* The access token and the user are kept only in memory - the access token in ***session.js*** and the user in `UserContext`.
* After an app restart the session is restored with the refresh token.

# Navigation Structure

### Root Navigation Logic

***App.jsx*** renders `RootNavigator` if there is a user and `AuthNavigator` otherwise. While the session is being restored a loading indicator is shown.

### Main Navigation

* **Auth stack** - `Login` and `Register`.
* **Root stack** (authenticated) - `Home`, `WorkoutNavigator` and `TimerNavigator`.

### Nested Navigation

* **HomeNavigator** - `BottomTabNavigator` nested in `RootNavigator` with Schedule, Workouts and Profile tabs.
    * **ScheduleNavigator** - `TopTabNavigator` nested in `HomeNavigator` with **Today** and **This Week** tabs.
    * **ProfileNavigator** - `StackNavigator` nested in `HomeNavigator` with `Profile` and `ChangePhoto` screens.
* **WorkoutNavigator** - nested in `RootNavigator` with `WorkoutDetails`, `AddEditWorkout`, `SelectWorkoutExercise`, `WorkoutExerciseForm`, `Exercises` and `ExerciseForm` screens.
* **TimerNavigator** - nested in `RootNavigator` with `WorkoutDetails`, `Timer` and `AddWorkout` screens. It is used when a workout is opened from the schedule. I have not yet implemented the `Timer` screen.

# List -> Details Flow

### List / Overview Screen

* **Workouts tab** - a list of the user's workouts displayed as cards with name, category and duration. The list can be filtered by workout category with the chips at the top, and it supports pull to refresh. Tapping a card opens the Workout Details screen. There is also a card that opens the Exercise library, and a floating button that adds a new workout.
* **Exercise library** - a searchable list of the user's exercises that can be filtered by category. Tapping an exercise opens the Exercise form to edit it.
* **Today** - the workouts scheduled for the current day.
* **This Week** - the unscheduled workouts and a day selector, which shows the workouts of the selected day.

### Details Screen

* Navigation is triggered with `navigation.navigate`, for example `navigate('WorkoutNavigator', { screen: 'WorkoutDetails', params: { workoutId } })`.
* The screen gets the `workoutId` (and `isTimerNav` when it is opened from the schedule) as route parameters and fetches the workout from the API.
* It shows the category, name, description, duration and the exercises with sets, reps and rest. From there the user can edit the workout.

# Data Source & Backend

### Backend type

* custom **Node.js** with **Express 5** server
* **PostgreSQL** with **Prisma ORM** database
* The API is under `https://easy-fit-api.vercel.app/api/v1/`. The client reads its URL from the `EXPO_PUBLIC_API_URL` variable.

# Data Operations

### Workouts (CRUD)

* **Read (GET):** The Workouts tab fetches `/workouts` (with the category filter) every time it is focused. The details screen fetches `/workouts/:id`.
* **Create (POST):** From the floating button the user opens the Add/Edit screen, fills in the name, category, description and picks exercises, and submits. The client sends `POST /workouts` and goes back to the list, which is fetched again.
* **Update (PUT):** The Edit button on the details screen opens the same form filled with the workout. The client sends `PUT /workouts/:id`.
* **Delete (DELETE):** The user taps delete and confirms in an alert. The client sends `DELETE /workouts/:id`.

Exercises and the workout and exercise categories work the same way with `/exercises`, `/workout-categories` and `/exercise-categories`.

### Schedule

* The schedule is fetched from `/schedule` by `ScheduleContext` when the app opens, and it is shared by the Today and This Week screens.
* Adding a workout, removing it, marking it as completed or moving it to another day sends the whole schedule with `POST /schedule?scheduleId=...`. After that the schedule is fetched again.
* **Drag and drop** (This Week) - long press on a workout and drag it. It can be dropped on the unscheduled list (to unschedule it) or on the list of the selected day (to schedule it).

# Forms & Validation

### Forms Used

* Login form
* Register form
* Add/Edit workout form
* Exercise form
* Workout exercise form (sets, reps and rest)
* Category form (name and color)

### Validation rules

* **email** field - required on the client and validated with `zod` on the server.
* **password** field - required and at least 6 characters long.
* **confirmPassword** field - must match the password.
* **workout name** and **category** - both required.
* **exercise name** and **category** - both required.
* **category name** - required.
* **sets, reps and rest** - number inputs with `-` and `+` buttons. They accept only digits and the buttons keep the value between the limits: sets 1-20, reps 1-100, rest 0-600 seconds (the rest changes by 5).

# Native Device Features

### Used Native Feature(s)

* Camera and Image Picker (`expo-image-picker`)
* Secure storage (`expo-secure-store`)
* File system (`expo-file-system`)

### Usage Description

* On the **Change Photo** screen the user can take a photo with the camera or choose one from the gallery. The app asks for the camera and media library permissions when needed. The photo is shown as a preview, copied to the app's document folder and the user's `photoUrl` is updated. The photo is displayed in the Avatar on the Profile screen.
* The refresh token is stored in the device's secure storage.

# Typical User Flow

1. The user opens the app and registers or logs in.
2. In the **Workouts** tab the user opens the Exercise library and creates exercises, then adds a workout with a name, a category and some exercises with sets, reps and rest.
3. In the **Schedule** tab, **This Week**, the user adds the workout with the "Add" button. It appears in the unscheduled list.
4. The user drags the workout to a day. The day chip shows a colored dot for it.
5. On the **Today** screen the user sees the workouts for the day, opens one and marks it as completed.
6. In the **Profile** tab the user can change the photo or log out.

# Error & Edge Case Handling

### Authentication errors

* **Failed login or registration:** the server's errors are shown under the matching field, and the `general` error below the button.

### Network or data errors

* **Validation:** the forms check the fields on the client first and the server validates the data again.
* **Loading states:** activity indicators are shown while data is loading, and the buttons show a loading state while submitting.
* **Cancelled requests:** `useItem` aborts the pending requests with an `AbortController` when the screen unmounts.

### Empty or missing data

* **Today:** "No workouts scheduled for today."
* **This Week:** "All your workouts are scheduled." and "Nothing scheduled. Enjoy your rest day!"
* **Add workout:** "No workouts yet."

# Not Implemented Yet

* The **Timer** screen is a static layout with mock data.

# Brief documentation

## Tech Stack

**Client:** React Native 0.88, Expo SDK 58, React 19, React Navigation 7, Axios, Reanimated, Gesture Handler, Expo SecureStore, Expo Image Picker

**API:** Node.js, Express 5, Prisma, PostgreSQL, JWT (access and refresh tokens), bcrypt, Zod

## Client architecture

```text
client/
│
├── src/
│   │
│   ├── App.jsx
│   ├── index.js
│   │
│   ├── components/          (Screen, Button, Card, Chip, TextField, NumberField, ScheduleItem,
│   │                         DaySelector, DropZone, WorkoutCard, ExerciseRow, CategoryForm, ...)
│   │
│   ├── screens/
│   │   ├── LoginScreen.jsx
│   │   ├── RegisterScreen.jsx
│   │   ├── TodayScreen.jsx
│   │   ├── WeekScreen.jsx
│   │   ├── WorkoutsScreen.jsx
│   │   ├── WorkoutDetailsScreen.jsx
│   │   ├── AddEditScreen.jsx
│   │   ├── AddWorkoutScreen.jsx
│   │   ├── SelectWorkoutExerciseScreen.jsx
│   │   ├── WorkoutExerciseFormScreen.jsx
│   │   ├── ExercisesScreen.jsx
│   │   ├── ExerciseFormScreen.jsx
│   │   ├── ProfileScreen.jsx
│   │   ├── ChangePhotoScreen.jsx
│   │   ├── TimerScreen.jsx
│   │   └── DashboardScreen.jsx
│   │
│   ├── navigators/
│   │   ├── AuthNavigator.jsx
│   │   ├── RootNavigator.jsx
│   │   ├── HomeNavigator.jsx
│   │   ├── ScheduleNavigator.jsx
│   │   ├── ProfileNavigator.jsx
│   │   ├── WorkoutNavigator.jsx
│   │   └── TimerNavigator.jsx
│   │
│   ├── contexts/
│   │   ├── UserContext.jsx
│   │   ├── ScheduleContext.jsx
│   │   └── ExerciseContext.jsx
│   │
│   ├── hooks/
│   │   ├── useUser.js
│   │   ├── useSchedule.js
│   │   ├── useExercises.js
│   │   ├── useItem.js
│   │   ├── useCategories.js
│   │   └── useCategoryManager.js
│   │
│   ├── services/
│   │   ├── api.js
│   │   ├── session.js
│   │   ├── index.js
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   ├── workout.service.js
│   │   ├── workoutCategories.service.js
│   │   ├── exercise.service.js
│   │   ├── exerciseCategories.service.js
│   │   └── schedule.service.js
│   │
│   ├── theme/
│   │   └── index.js
│   │
│   └── data/
│       └── mockData.js
│
├── app.json
├── eas.json
├── package.json
└── .env
```

Components render the UI, hooks and contexts hold the state and data logic, and services make the HTTP requests. `api.js` is the only Axios instance.

## API architecture

```text
api/
│
├── src/
│   │
│   ├── index.js
│   ├── routes.js
│   │
│   ├── routers/        (auth, user, workout, exercise, categories, schedule)
│   ├── controllers/
│   ├── services/
│   ├── repos/          (Prisma queries)
│   ├── middlewares/    (auth.middleware.js)
│   ├── schemas/        (user.schema.js)
│   ├── utils/          (token.util.js, errors.util.js)
│   └── lib/prisma.js
│
├── prisma/             (schema.prisma and migrations)
└── .env
```

Routers define the routes, controllers handle the request and response, services hold the logic and repos talk to the database.
