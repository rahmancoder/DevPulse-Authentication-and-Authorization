
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    

// src/db/index.ts
import { Pool } from "pg";

// src/config/index.ts
import { env } from "process";
import dotenv from "dotenv";
dotenv.config({ quiet: true });
var config = {
  port: env.PORT,
  connection_string: env.DATABASE_URL,
  jwt_secret_key: env.JWT_SECRET_KEY
};
var config_default = config;

// src/db/index.ts
var pool = new Pool({
  connectionString: config_default.connection_string
});
var initDB = async () => {
  try {
    await pool.query(`
            
            CREATE TABLE IF NOT EXISTS users (
            
            id SERIAL PRIMARY KEY,

            name VARCHAR(50) NOT NULL,

            email VARCHAR(30) UNIQUE NOT NULL,
            password TEXT NOT NULL,
            
            role VARCHAR(20) DEFAULT 'contributor'
            CHECK (role IN ('maintainer', 'contributor')),


            created_at TIMESTAMP DEFAULT NOW(),

            updated_at TIMESTAMP DEFAULT NOW()
        )
            
            
            
            `);
    await pool.query(`
            
            CREATE TABLE IF NOT EXISTS issues(
            
            id SERIAL PRIMARY KEY,

            title VARCHAR(150) NOT NULL,
            
            description TEXT NOT NULL
            CHECK(CHAR_LENGTH(description) >= 20),

            type VARCHAR(20) NOT NULL
            CHECK (type IN ('bug', 'feature_request')),


            status VARCHAR(20) DEFAULT 'open'
            CHECK (status IN ('open', 'in_progress', 'resolved')),


            reporter_id INT NOT NULL
            REFERENCES users(id),


            created_at TIMESTAMP DEFAULT NOW(),

            updated_at TIMESTAMP DEFAULT NOW()
            
            )
            
            
            
            
            
            `);
    console.log("Database connected successfully");
  } catch (error) {
    console.log(error);
  }
};

// src/app.ts
import cors from "cors";
import express from "express";

// src/modules/auth/auth.route.ts
import { Router } from "express";

// src/modules/auth/auth.service.ts
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
var signUpUserIntoDB = async (payload) => {
  const { name, email, password, role } = payload;
  const hashPassword = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `
    INSERT INTO users (name, email, password,role) VALUES($1, $2, $3, COALESCE($4, 'contributor')) RETURNING *
    
    
    `,
    [name, email, hashPassword, role]
  );
  delete result.rows[0].password;
  return result.rows[0];
};
var loginUserIntoDB = async (payload) => {
  const { email, password } = payload;
  const userData = await pool.query(
    `
    SELECT * FROM users WHERE email = $1
    `,
    [email]
  );
  if (userData.rows.length === 0) {
    throw new Error("Invalid email or password");
  }
  const user = userData.rows[0];
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error("Invalid password");
  }
  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
  const accessToken = jwt.sign(jwtPayload, config_default.jwt_secret_key, { expiresIn: "7d" });
  const userAdditionalInfo = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
    updated_at: user.updated_at
  };
  return { token: accessToken, user: userAdditionalInfo };
};
var authService = {
  signUpUserIntoDB,
  loginUserIntoDB
};

// src/utility/sendResponse.ts
var sendResponse = (res, data) => {
  res.status(data.statusCode).json({
    success: data.success,
    message: data.message,
    data: data.data,
    error: data.error
  });
};
var sendResponse_default = sendResponse;

// src/modules/auth/auth.controller.ts
var signUpUser = async (req, res) => {
  try {
    const result = await authService.signUpUserIntoDB(req.body);
    sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      // data: result.rows[0],
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: 500,
      success: false,
      message: "Failed",
      error: error.message
    });
  }
  ;
};
var loginUser = async (req, res) => {
  try {
    const result = await authService.loginUserIntoDB(req.body);
    const { token } = result;
    res.status(200).json({
      success: true,
      message: "Login successful ",
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to login",
      error: error.message
    });
  }
};
var authController = {
  signUpUser,
  loginUser
};

// src/modules/auth/auth.route.ts
var router = Router();
router.post("/signup", authController.signUpUser);
router.post("/login", authController.loginUser);
var authRoutes = router;

// src/modules/issuetracker/issue.route.ts
import { Router as Router2 } from "express";

// src/modules/issuetracker/issue.service.ts
var createIssueIntoDB = async (payload, userID) => {
  const { title, description, type } = payload;
  const reporter_id = userID;
  const result = await pool.query(`
        INSERT INTO issues (title, description, type, reporter_id)
        VALUES ($1, $2, $3,$4)
        RETURNING *
        `, [title, description, type, reporter_id]);
  return result.rows[0];
};
var getAllIssuesFromDB = async (query) => {
  const { sort = "newest", type, status } = query;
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
  const reporterInfo = await pool.query(`
        SELECT id, name, role FROM users WHERE id IN (SELECT reporter_id FROM issues)
    `);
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
        role: reporter?.role
      },
      created_at: issue.created_at,
      updated_at: issue.updated_at
    };
  });
  return formattedIssues;
};
var getSingleIssueByIdFromDB = async (id) => {
  const issueResult = await pool.query(
    `
        SELECT * FROM issues WHERE id=$1
    `,
    [id]
  );
  const issues = issueResult.rows[0];
  if (!issues) {
    throw new Error("Issue not found");
  }
  const reporterInfo = await pool.query(`
        SELECT id, name, role FROM users WHERE id IN (SELECT reporter_id FROM issues)
    `);
  const reporter = reporterInfo.rows[0];
  if (!reporter) {
    throw new Error("Reporter User not found");
  }
  const formattedIssue = {
    id: issues.id,
    title: issues.title,
    description: issues.description,
    type: issues.type,
    status: issues.status,
    reporter: {
      id: reporter?.id,
      name: reporter?.name,
      role: reporter?.role
    },
    created_at: issues.created_at,
    updated_at: issues.updated_at
  };
  return formattedIssue;
};
var updateIssueInDB = async (id, payload, userID) => {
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
  if (user.id === issue.reporter_id && user.role == "contributor" && issue.status == "open" || user.role == "maintainer") {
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
  } else {
    throw new Error("Unauthorized to update this issue");
  }
};
var deleteIssueFromDB = async (id) => {
  const result = await pool.query(`
        DELETE FROM issues WHERE id=$1 RETURNING *
    `, [id]);
  return result;
};
var issueService = {
  createIssueIntoDB,
  getAllIssuesFromDB,
  getSingleIssueByIdFromDB,
  updateIssueInDB,
  deleteIssueFromDB
};

// src/modules/issuetracker/issue.controller.ts
var createIssue = async (req, res) => {
  try {
    const userID = req.user?.id;
    const result = await issueService.createIssueIntoDB(req.body, userID);
    sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "Issue created successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: 500,
      success: false,
      message: "Failed to create issue",
      error: error.message
    });
  }
};
var getAllIssues = async (req, res) => {
  try {
    const query = req.query;
    const result = await issueService.getAllIssuesFromDB(query);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Issues retrieved successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: 500,
      success: false,
      message: "Failed to get issues",
      error: error.message
    });
  }
};
var getSingleIssue = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await issueService.getSingleIssueByIdFromDB(id);
    if (!result) {
      return sendResponse_default(res, {
        statusCode: 404,
        success: false,
        message: "Issue not found",
        data: {}
      });
    }
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Single Issue retrieved successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: 500,
      success: false,
      message: "Failed to get issue",
      error: error.message
    });
  }
};
var updateIssue = async (req, res) => {
  const { id } = req.params;
  try {
    const userID = req.user?.id;
    const result = await issueService.updateIssueInDB(id, req.body, userID);
    if (!result) {
      return sendResponse_default(res, {
        statusCode: 404,
        success: false,
        message: "Issue not found",
        data: {}
      });
    }
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Issue updated successfully",
      data: result
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: 500,
      success: false,
      message: "Failed to update issue",
      error: error.message
    });
  }
};
var deleteIssue = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await issueService.deleteIssueFromDB(id);
    if (result.rowCount === 0) {
      return sendResponse_default(res, {
        statusCode: 404,
        success: false,
        message: "Issue not found",
        data: {}
      });
    }
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Issue deleted successfully",
      data: {}
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: 500,
      success: false,
      message: "Failed to delete issue",
      error: error.message
    });
  }
};
var issueController = {
  createIssue,
  getAllIssues,
  getSingleIssue,
  updateIssue,
  deleteIssue
};

// src/middleware/auth.ts
import jwt2 from "jsonwebtoken";
var auth = (...roles) => {
  return async (req, res, next) => {
    try {
      const token = req.headers.authorization;
      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized, token is missing"
        });
      }
      const decodedToken = jwt2.verify(token, config_default.jwt_secret_key);
      const useData = await pool.query(
        `
            SELECT * FROM users WHERE email=$1
            `,
        [decodedToken.email]
      );
      const user = useData.rows[0];
      if (useData.rows.length === 0) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized, user not found"
        });
      }
      if (roles.length > 0 && !roles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: "Forbidden, you don't have permission to Access"
        });
      }
      req.user = decodedToken;
      next();
    } catch (error) {
      next(error);
    }
  };
};
var auth_default = auth;

// src/types/index.ts
var USER_ROLES = {
  maintainer: "maintainer",
  contributor: "contributor"
};

// src/modules/issuetracker/issue.route.ts
var router2 = Router2();
router2.post("/", auth_default(USER_ROLES.contributor, USER_ROLES.maintainer), issueController.createIssue);
router2.get("/", issueController.getAllIssues);
router2.get("/:id", issueController.getSingleIssue);
router2.put("/:id", auth_default(USER_ROLES.contributor, USER_ROLES.maintainer), issueController.updateIssue);
router2.delete("/:id", auth_default(USER_ROLES.maintainer), issueController.deleteIssue);
var issueRoutes = router2;

// src/middleware/globalErrorHandler.ts
var globalErrorHandler = (err, req, res, next) => {
  res.status(500).json(
    {
      success: false,
      message: err.message || "Internal Server Error"
    }
  );
};
var globalErrorHandler_default = globalErrorHandler;

// src/app.ts
var app = express();
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: "http://localhost:3000"
  })
);
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Mustafiz Authentication DevPulse Project",
    author: "Mustafizur Rahman"
  });
});
app.use("/api/auth", authRoutes);
app.use("/api/issues", issueRoutes);
app.use(globalErrorHandler_default);
var app_default = app;

// src/server.ts
var main = async () => {
  await initDB();
  const port = config_default.port || 3e3;
  app_default.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
};
main();
//# sourceMappingURL=server.js.map