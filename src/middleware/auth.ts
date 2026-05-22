import type { NextFunction, Request, Response } from "express";
import type { ROLES } from "../types";
import config from "../config";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { pool } from "../db";


const auth = (...roles: ROLES[]) => {


    // console.log(roles);

    return async (req: Request, res: Response, next: NextFunction) => {

        try {

            //  console.log(roles);


            const token = req.headers.authorization;

            // console.log(token);

            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized, token is missing",
                });
            }


            const decodedToken = jwt.verify(token as string, config.jwt_secret_key) as JwtPayload;

            // console.log(decodedToken);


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



            req.user = decodedToken;


            next();
        }

        catch (error: any) {
            // console.log(error.message);
            next(error);
        }

    };

};


export default auth;