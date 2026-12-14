import { Router } from "express";
import { userAuth } from "../middlewares/userAuth.js";
import { register, login, getMe, logout, getallUser } from "../controllers/auth.controller.js";

const userRouter = Router();

userRouter.post("/register", register);      //  api/auth/register
userRouter.post("/login", login);
userRouter.get("/me", userAuth, getMe);

userRouter.post("/logout", logout);
userRouter.get("/allUser", userAuth, getallUser)

 
export default userRouter;