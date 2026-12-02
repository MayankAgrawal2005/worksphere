import express from "express";
import cors from "cors";
import apiRoutes from "./routes/index.js";

import cookieParser from "cookie-parser";
import { env } from "./config/env.js";

const app = express();

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
app.use("/api", apiRoutes);

export default app;