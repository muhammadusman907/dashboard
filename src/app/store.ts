import { configureStore } from '@reduxjs/toolkit'
import loginReducer from '../components/login/login-slice'
import userReducer from '../components/user-form/user-slice'
import { Api } from './services/api'
import { Courses } from './services/courses'
import adminLayoutReducer from './reducers/admin_layout'
import moduleLayoutReducer from './reducers/modules'
import loaderReducer from './reducers/loaderSlice'
import { Orders } from './services/orders'
import { Reports } from './services/reports'
import { UserActivity } from './services/user-activity'
import { Certificates } from './services/certificates'
import { SelfSignups } from './services/self-signups'
import { IncidentAndHazard } from './services/incident-and-hazard'
import { Asset } from './services/asset'
import { Dashboard } from './services/dashboard'
import { LocationAndDivision } from './services/location-and-division'
import { PositionAndRole } from './services/position-and-role'
import { PublicApi } from './services/public-api'
import { StripeCheckout } from './services/stripe'

export const store = configureStore({
  reducer: {
    layout: adminLayoutReducer,
    login: loginReducer,
    modules: moduleLayoutReducer,
    user: userReducer,
    loader: loaderReducer,
    [Api.reducerPath]: Api.reducer,
    [Courses.reducerPath]: Courses.reducer,
    [Orders.reducerPath]: Orders.reducer,
    [Reports.reducerPath]: Reports.reducer,
    [UserActivity.reducerPath]: UserActivity.reducer,
    [Certificates.reducerPath]: Certificates.reducer,
    [SelfSignups.reducerPath]: SelfSignups.reducer,
    [IncidentAndHazard.reducerPath]: IncidentAndHazard.reducer,
    [Asset.reducerPath]: Asset.reducer,
    [Dashboard.reducerPath]: Dashboard.reducer,
    [LocationAndDivision.reducerPath]: LocationAndDivision.reducer,

    [PositionAndRole.reducerPath]: PositionAndRole.reducer,
    [PublicApi.reducerPath]: PublicApi.reducer,
    [StripeCheckout.reducerPath]: StripeCheckout.reducer,
    //users: usersReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      Api.middleware,
      Courses.middleware,
      Orders.middleware,
      Reports.middleware,
      UserActivity.middleware,
      Certificates.middleware,
      SelfSignups.middleware,
      IncidentAndHazard.middleware,
      Asset.middleware,
      Dashboard.middleware,
      // LocationAndDivision.middleware,
      LocationAndDivision.middleware,
      PositionAndRole.middleware,
      PublicApi.middleware,
      StripeCheckout.middleware
    ),
})

export type RootState = ReturnType<typeof store.getState>

export type AppDispatch = typeof store.dispatch
