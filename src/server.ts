// Assignment 2 Satrts Here


import { initDB } from "./db";
import config from "./config";
import app from "./app";



const main = async () => {
    await initDB();


    const port = config.port || 3000;
    app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });

}

main();


