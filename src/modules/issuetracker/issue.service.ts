import type { Request } from "express";
import { pool } from "../../db";
import type { IIssue, IssueQuery } from "./issues.interface";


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



};


const getAllIssuesFromDB = async (query: IssueQuery) => {

    // const result = await pool.query(`
    //     SELECT * FROM issues
    // `);

    const { sort = "newest", type, status } = query;

    // console.log("Received query parameters:", { sort, type, status });

    let queryfilter = `SELECT * FROM issues `;


    if (type === "bug") {
        queryfilter += `WHERE type='bug' `;

    }
    if (type === "feature_request") {
        queryfilter += `WHERE type='feature_request' `;
    }

    if (status === "open") {
        queryfilter += `WHERE status='open' `;
    }
    if (status === "in_progress") {
        queryfilter += `WHERE status='in_progress' `;
    }

    if (status === "resolved") {
        queryfilter += `WHERE status='resolved' `;
    }

    if (sort === "newest") {
        queryfilter += `ORDER BY created_at DESC`;
    }
    if (sort === "oldest") {
        queryfilter += `ORDER BY created_at ASC`;
    }

    const issueResult = await pool.query(queryfilter);

    // const issueResult = await pool.query(`
    //     SELECT * FROM issues
    // `);

    const reporterInfo = await pool.query(`
        SELECT id, name, role FROM users WHERE id IN (SELECT reporter_id FROM issues)
    `);

    // return { issues: result.rows, reporterInfo: reporterInfo.rows };
    // return { issues: result, reporterInfo: reporterInfo };

    const issues = issueResult.rows;

    const users = reporterInfo.rows;


    const formattedIssues = issues.map((issue) => {

        const reporter = users.find((user) => user.id === issue.reporter_id);

        return {
            id: issue.id,
            title: issue.title,
            description: issue.description,
            type: issue.type,
            status: issue.status,

            reporter: {
                id: reporter?.id,
                name: reporter?.name,
                role: reporter?.role,
            },

            created_at: issue.created_at,
            updated_at: issue.updated_at,
        };


    });

    // return formattedIssues || issueResult.rows;


    return formattedIssues;










};



const getSingleIssueByIdFromDB = async (id: string) => {

    // const issueId = parseInt(id);
    const issueResult = await pool.query(`
        SELECT * FROM issues WHERE id=$1
    `,
        [id],);

    // return issueResult.rows[0];

    const issues = issueResult.rows[0];

    if (!issues) {
        throw new Error("Issue not found");
    }


    const reporterInfo = await pool.query(`
        SELECT id, name, role FROM users WHERE id IN (SELECT reporter_id FROM issues)
    `);


    // const issues = issueResult.rows[0];

    // const users = reporterInfo.rows[0];
    const reporter = reporterInfo.rows[0];


    if (!reporter) {
        throw new Error("Reporter User not found");
    }

    // return { issues, users };


    const formattedIssue = {
        id: issues.id,
        title: issues.title,
        description: issues.description,
        type: issues.type,
        status: issues.status,

        reporter: {
            id: reporter?.id,
            name: reporter?.name,
            role: reporter?.role,
        },

        created_at: issues.created_at,
        updated_at: issues.updated_at,
    };

    return formattedIssue;





    // return formattedIssues;
    // return formattedIssues.rows;

    // return formattedIssues.rows[0];
};



const updateIssueInDB = async (id: string, payload: IIssue, userID: string) => {


    const userInfo = await pool.query(`
        SELECT id, name, role FROM users WHERE id=$1
    `, [userID]);


    const reporterInfo = await pool.query(`
        SELECT * FROM issues WHERE id=$1
    `, [id]);


    if (userInfo.rows.length === 0) {
        throw new Error("User not found");
    }

    if (reporterInfo.rows.length === 0) {
        throw new Error("Issue not found");
    }

    const user = userInfo.rows[0];
    const issue = reporterInfo.rows[0];


    const { title, description, type, status } = payload;
    console.log("Payload received for update:", payload);


    if (user.id === issue.reporter_id && user.role == "contributor" && issue.status == "open"
        || user.role == "maintainer") {
        const result = await pool.query(`
        UPDATE issues
        SET 
        title=COALESCE($1, title), 
        description=COALESCE($2, description), 
        type=COALESCE($3, type), 
        status=COALESCE($4, status),
        updated_at=NOW()
        WHERE id=$5
        RETURNING *
    `, [title, description, type, status, id]);

        return result.rows[0];
    }

    else {
        throw new Error("Unauthorized to update this issue");
    }




};






const deleteIssueFromDB = async (id: string) => {


    // Do i need to check here from database users table 
    // for maintainer role or not 

    const result = await pool.query(`
        DELETE FROM issues WHERE id=$1 RETURNING *
    `, [id]);

    // return result.rows[0];
    return result;
};

export const issueService = {
    createIssueIntoDB,
    getAllIssuesFromDB,
    getSingleIssueByIdFromDB,
    updateIssueInDB,
    deleteIssueFromDB,
}