import express from "express";
import GithubController from "../controller/github.controller.js";
const router = express.Router();

const GithubControllers = new GithubController()

router.get(
    "/signup",
    GithubControllers.githubSignupInit.bind(GithubControllers)
)

router.get(
    "/login",
    GithubControllers.githubLoginInit.bind(GithubControllers)
)

router.get(
    "/callback",
    GithubControllers.githubCallback.bind(GithubControllers)
)

export default router;