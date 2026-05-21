import bcrypt from "bcrypt";
// import bcrypt from "bcryptjs";

import type { IUser } from "./authUser.interface"
import { pool } from "../../db";




const signUpUserIntoDB = async (payload: IUser) => {

    const { name, email, password, role } = payload;

    console.log(payload);

    const hashPassword = await bcrypt.hash(password, 10);


    const result = await pool.query(
        `
    INSERT INTO users (name, email, password,role) VALUES($1, $2, $3, COALESCE($4, 'contributor')) RETURNING *
    
    
    `, [name, email, hashPassword, role],);

    delete result.rows[0].password;

    // return result;
    return result.rows[0];
}

export const authService = {
    signUpUserIntoDB,
}