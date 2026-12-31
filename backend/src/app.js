import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import helmet from 'helmet'
import userRoutes from "./routes/user.routes.js"
import errorHandlingMiddleware from './middleware/errorHandling.middleware.js';
import resumeRoutes from "./routes/resume.routes.js"
import googleRoutes from "./routes/google.routes.js"
import githubRoutes from "./routes/github.routes.js"
import { config } from './config/config.js'

const app = express();

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: {
    policy: "cross-origin"
  }
}))

app.use(express.json())

app.use(
  cors({
    origin: config.FRONT_END_URLS,
    credentials: true,
  })
);

app.use(cookieParser())

app.use("/api/v1/users", userRoutes)
app.use("/api/v1/users/google", googleRoutes);
app.use("/api/v1/users/github", githubRoutes);

app.use("/api/v1/resume", resumeRoutes)

app.use(errorHandlingMiddleware)

export default app;

//https://github.com/Annu12348/CareerAI/commit/3e81a29170f8fef16f8e0f28760692dc2bddb14
// 4#diff-0b7d3f6166cd68d20956b057e17c6bfc436061876ac382ab279777bb8f0553d8
//01:00 to 3:00 => 2:00 Hourse
