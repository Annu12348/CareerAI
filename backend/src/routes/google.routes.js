import express from "express";
import GoogleController from "../controller/google.controller.js";
const router = express.Router();

const GoogleControllers = new GoogleController()

router.get(
    "/signup",
    GoogleControllers.googleSignupInit.bind(GoogleControllers)
)

router.get(
    "/login",
    GoogleControllers.googleLoginInit.bind(GoogleControllers)
)

router.get(
    "/callback",
    GoogleControllers.googleCallback.bind(GoogleControllers)
)

export default router;