import type { NextFunction, Request, Response } from "express";
import type { ROLES } from "../types";
import config from "../config";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { pool } from "../db";


const auth = (...roles: ROLES[]) => {


    console.log(roles);

    return async (req: Request, res: Response, next: NextFunction) => {

        try {

            //  console.log(roles);

            //1.cheking the accesstoken exist or not
            //2. if token exist then validate and verify token
            //3.finding the user from the database
            //4. if user is allowed to route certain api or not

            const token = req.headers.authorization;

            console.log(token);

            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized, token is missing",
                });
            }


            const decodedToken = jwt.verify(token as string, config.jwt_secret_key) as JwtPayload;

            console.log(decodedToken);


            const useData = await pool.query(
                `
            SELECT * FROM users WHERE email=$1
            `, [decodedToken.email],
            );

            // console.log(useData);

            const user = useData.rows[0];

            if (useData.rows.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized, user not found",
                });
            }



            if (roles.length > 0 && !roles.includes(user.role)) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden, you don't have permission to Access",
                });
            }



            // Now we have to set global namespace 
            req.user = decodedToken;

            // We can use this req.user value in CreateIssue service business logic to set reporter_id from req.user.id


            next();
        }

        catch (error: any) {
            // console.log(error.message);
            next(error);
        }

    };

};


export default auth;