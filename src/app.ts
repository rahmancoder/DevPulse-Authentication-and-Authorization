import cors from "cors";

import type { Application, Request, Response } from "express";

import express from "express";
import { authRoutes } from "./modules/auth/auth.route";
import { issueRoutes } from "./modules/issuetracker/issue.route";
import globalErrorHandler from "./middleware/globalErrorHandler";


const app: Application = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));


app.use(
    cors({
        origin: "http://localhost:3000",
    }),
);



app.get("/", (req: Request, res: Response) => {

    // res.send("Mustafiz Authentication DevPulse Project");

    res.status(200).json({
        message: "Mustafiz Authentication DevPulse Project",
        author: "Mustafizur Rahman",
    });
});

app.use("/api/auth", authRoutes);

app.use("/api/issues", issueRoutes);



app.use(globalErrorHandler);

export default app;



