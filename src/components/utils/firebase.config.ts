// import { initializeApp } from 'firebase/app'
// import { getFirestore } from 'firebase/firestore'
// import { getMessaging } from 'firebase/messaging'
// const { VITE_APP_VAPID_KEY } = import.meta.env

// VITE_FIREBASE_MEASUREMENT_ID, VITE_FIREBASE_APP_ID, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_STORAGE_BUCKET, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_API_KEY

// const firebaseConfig = {
// }

// // Initialize Firebase
// const app = initializeApp(firebaseConfig)
// export const db = getFirestore(app)
// export const messaging = getMessaging(app)

// export { db }

// export const generateToken = async () => {
//   const permission = await Notification.requestPermission()

//   if (permission === 'granted') {
//     const token = await getToken(messaging, {
//       vapidKey: VITE_APP_VAPID_KEY,
//     })
//     if (token) {
//       console.log('FCM Token: ', token)
//     } else {
//       console.error('Failed to retrieve FCM token')
//     }
//   } else {
//     console.error('Notification permission denied')
//   }
// }
