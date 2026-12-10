import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import helmet from 'helmet'
import userRoutes from "./routes/user.routes.js"
import errorHandlingMiddleware from './middleware/errorHandling.middleware.js';
import resumeRoutes from "./routes/resume.routes.js"
import googleRoutes from "./routes/google.routes.js"
import githubRoutes from "./routes/github.routes.js"

const allowedOrigins = [
  "http://localhost:3000",
  "https://career-ai-woad.vercel.app",
];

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
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(cookieParser())

app.use("/api/v1/users", userRoutes)
app.use("/api/v1/users/google", googleRoutes);
app.use("/api/v1/users/github", githubRoutes);

app.use("/api/v1/resumes", resumeRoutes)

app.use(errorHandlingMiddleware)

export default app;


//signup improve karna verification ke hisab se.
//verification api banana 