// Assignment 2 Satrts Here

import express from "express";
import type { Application, Request, Response } from "express";
import { initDB } from "./db";
import config from "./config";

const app: Application = express();

// app.get("/", (req: Request, res: Response) => {
//     res.send("Hello, World!");
// });


const main = async () => {
    await initDB();


    // app.listen(3000, () => {
    //     console.log("Server is running on port 3000");
    // });

    app.listen(config.port, () => {
        console.log(`Server is running on port ${config.port}`);
    });

}

main();


