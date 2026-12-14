import { configureStore } from "@reduxjs/toolkit";
import userSlice from "@/redux/features/userSlice";

const chatStore = configureStore({
  reducer: {
    user: userSlice,
  },
});

export default chatStore;