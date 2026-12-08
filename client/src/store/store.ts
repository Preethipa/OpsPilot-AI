
import {
  configureStore,
  createListenerMiddleware,
} from "@reduxjs/toolkit";

import authReducer, { logout } from "./slices/authSlice";
import { authStorage } from "../utils/authStorage";
import dashboardReducer from "./slices/dashboardSlice";

const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening({
  actionCreator: logout,
  effect: async () => {
    authStorage.clear();
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
      dashboard: dashboardReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(listenerMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
