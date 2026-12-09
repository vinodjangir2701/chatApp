"use client";
import { useEffect } from "react";
import { Provider, useDispatch } from "react-redux";
import chatStore from "@/redux/chatStore";
import { setUserData } from "@/redux/features/userSlice";

function SetUser({ user }) {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(setUserData(user ?? null));
  }, [user, dispatch]);
  return null;
}

export default function ReduxProvider({ children, user }) {
  return (
    <Provider store={chatStore}>
      <SetUser user={user} />
      {children}
    </Provider>
  );
}