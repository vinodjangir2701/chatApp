import { Router } from "express";
import { authProtectUser } from "../middlewares/authProtectUser.js";
import { register, login, getMe, logout, getallUser } from "../controllers/auth.controller.js";

const userRouter = Router();

userRouter.post("/register", register);      //  api/auth/register
userRouter.post("/login", login);
userRouter.get("/me", authProtectUser, getMe);

userRouter.post("/logout", logout);
userRouter.get("/allUser", authProtectUser, getallUser)

 
export default userRouter;