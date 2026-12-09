import { createSlice, current } from "@reduxjs/toolkit";
const userSlice = createSlice({
  
  name: "user",
  initialState : { userItem : null },
  
  reducers: {
    setUserData: (state, action) => {
      state.userItem = action.payload;
      //  console.log("state", current(state));
    },
  },

})

export const { setUserData } = userSlice.actions;
export default userSlice.reducer;