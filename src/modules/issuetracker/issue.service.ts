import type { Request } from "express";
import { pool } from "../../db";


const createIssueIntoDB = async (payload: any, userID: number) => {

    const { title, description, type } = payload;

    const reporter_id = userID;
    // const { title, description, type } = payload;

    // Now to get user id from reporter_i ,
    // I need to verify the user with valid token JWT payload
    // Where we will set req.user value globally cause we need user id here
    // user id as reporter_id from req.user.id

    const result = await pool.query(`
        INSERT INTO issues (title, description, type, reporter_id)
        VALUES ($1, $2, $3,$4)
        RETURNING *
        `, [title, description, type, reporter_id]);

    return result.rows[0];



}


export const issueService = {
    createIssueIntoDB,
}