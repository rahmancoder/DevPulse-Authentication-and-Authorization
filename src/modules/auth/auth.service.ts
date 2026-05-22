import bcrypt from "bcrypt";
// import bcrypt from "bcryptjs";

import type { IUser } from "./authUser.interface"
import { pool } from "../../db";
import jwt from "jsonwebtoken";
import config from "../../config";




const signUpUserIntoDB = async (payload: IUser) => {

    const { name, email, password, role } = payload;

    // console.log(payload);

    const hashPassword = await bcrypt.hash(password, 10);


    const result = await pool.query(
        `
    INSERT INTO users (name, email, password,role) VALUES($1, $2, $3, COALESCE($4, 'contributor')) RETURNING *
    
    
    `, [name, email, hashPassword, role],);

    delete result.rows[0].password;

    // return result;
    return result.rows[0];
}


const loginUserIntoDB = async (payload: { email: string, password: string }) => {

    const { email, password } = payload;

    // console.log(payload);

    const userData = await pool.query(
        `
    SELECT * FROM users WHERE email = $1
    `, [email]);


    if (userData.rows.length === 0) {
        throw new Error("Invalid email or password");
    }

    const user = userData.rows[0];

    // const isMatch = await bcrypt.compare(password, userData.rows[0].password);

    const isMatch = await bcrypt.compare(password, user.password);


    if (!isMatch) {
        throw new Error("Invalid password");
    }


    // Generate Token
    const jwtPayload = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    };

    const accessToken = jwt.sign(jwtPayload, config.jwt_secret_key, { expiresIn: "7d" });

    const userAdditionalInfo = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
        updated_at: user.updated_at,
    };

    return { token: accessToken, user: userAdditionalInfo };
}



export const authService = {
    signUpUserIntoDB,
    loginUserIntoDB,
}