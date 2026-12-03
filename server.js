const express = require("express");
const path = require("path");
const fs = require("fs");
const session = require("express-session");
const FileStoreFactory = require("session-file-store");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;
const FileStore = FileStoreFactory(session);


/* ========================================
   FILE LOCATIONS
======================================== */

const publicFolder = path.join(__dirname, "public");
const projectsFile = path.join(__dirname, "projects.json");
const teamFile = path.join(__dirname, "team.json");
const settingsFile = path.join(__dirname, "settings.json");
const activityFile = path.join(__dirname, "activity.json");
const sessionsFolder = path.join(__dirname, "sessions");


/* ========================================
   POSTGRESQL
======================================== */

if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is missing.");
    process.exit(1);
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,

    ssl:
        process.env.NODE_ENV === "production"
            ? {
                rejectUnauthorized: false
            }
            : false
});


async function initializeDatabase() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
            id BIGSERIAL PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role VARCHAR(20) NOT NULL DEFAULT 'member',
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

            CONSTRAINT valid_role
            CHECK (role IN ('admin', 'member'))
        )
    `);

    const adminHash = await bcrypt.hash(
        "Admin123!",
        12
    );

    const memberHash = await bcrypt.hash(
        "Member123!",
        12
    );

    await pool.query(
        `
            INSERT INTO users (
                name,
                email,
                password_hash,
                role
            )
            VALUES ($1, $2, $3, 'admin')
            ON CONFLICT (email) DO NOTHING
        `,
        [
            "Jana Hani",
            "admin@orbit.com",
            adminHash
        ]
    );

    await pool.query(
        `
            INSERT INTO users (
                name,
                email,
                password_hash,
                role
            )
            VALUES ($1, $2, $3, 'member')
            ON CONFLICT (email) DO NOTHING
        `,
        [
            "Demo Member",
            "member@orbit.com",
            memberHash
        ]
    );
}


/* ========================================
   DEFAULT DATA
======================================== */

const defaultSettings = {
    workspaceName: "Orbit",
    displayName: "Jana Hani",
    emailNotifications: true,
    projectUpdates: true,
    weeklySummary: false
};

const defaultActivity = [
    {
        id: 1,
        type: "project",
        message: "Amira updated Nova Website",
        createdAt: new Date().toISOString()
    },
    {
        id: 2,
        type: "team",
        message: "Nour joined Pulse Mobile",
        createdAt: new Date().toISOString()
    }
];


/* ========================================
   JSON HELPERS
======================================== */

function ensureJsonFile(filePath, defaultValue) {
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(
            filePath,
            JSON.stringify(defaultValue, null, 2),
            "utf8"
        );
    }
}


function readJsonFile(filePath, fallback) {
    try {
        ensureJsonFile(filePath, fallback);

        const data = fs.readFileSync(
            filePath,
            "utf8"
        );

        return JSON.parse(data);

    } catch (error) {
        console.error(
            `Could not read ${filePath}:`,
            error
        );

        return fallback;
    }
}


function saveJsonFile(filePath, data) {
    fs.writeFileSync(
        filePath,
        JSON.stringify(data, null, 2),
        "utf8"
    );
}


ensureJsonFile(projectsFile, []);
ensureJsonFile(teamFile, []);
ensureJsonFile(settingsFile, defaultSettings);
ensureJsonFile(activityFile, defaultActivity);

if (!fs.existsSync(sessionsFolder)) {
    fs.mkdirSync(sessionsFolder);
}


/* ========================================
   GENERAL MIDDLEWARE
======================================== */

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

app.disable("x-powered-by");

app.use(
    helmet({
        contentSecurityPolicy: false
    })
);

app.use(
    express.json({
        limit: "50kb"
    })
);

app.use(
    express.urlencoded({
        extended: false,
        limit: "50kb"
    })
);


/* ========================================
   SESSION CONFIGURATION
======================================== */

app.use(
    session({
        name: "orbit.sid",

        secret:
            process.env.SESSION_SECRET ||
            "orbit-development-secret-change-before-deployment",

        store: new FileStore({
            path: sessionsFolder,
            retries: 1,
            logFn: function () {}
        }),

        resave: false,
        saveUninitialized: false,

        cookie: {
            httpOnly: true,
            sameSite: "lax",

            secure:
                process.env.NODE_ENV === "production",

            maxAge:
                1000 * 60 * 60 * 8
        }
    })
);


/* ========================================
   AUTHENTICATION RATE LIMIT
======================================== */

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        message:
            "Too many attempts. Please try again later."
    }
});


/* ========================================
   AUTHENTICATION HELPERS
======================================== */

function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message:
                "Please sign in to continue."
        });
    }

    next();
}


function requireAdmin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message:
                "Please sign in to continue."
        });
    }

    if (req.session.user.role !== "admin") {
        return res.status(403).json({
            message:
                "Administrator permission is required."
        });
    }

    next();
}


function canManageProjects(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message:
                "Please sign in to continue."
        });
    }

    const allowedRoles = [
        "admin",
        "member"
    ];

    if (!allowedRoles.includes(req.session.user.role)) {
        return res.status(403).json({
            message:
                "You do not have permission to update projects."
        });
    }

    next();
}


function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email
    );
}


function createInitials(name) {
    return String(name || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => word.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase();
}


function startUserSession(
    req,
    res,
    user,
    statusCode,
    message
) {
    req.session.regenerate((error) => {
        if (error) {
            console.error(
                "Session regeneration error:",
                error
            );

            return res.status(500).json({
                message:
                    "Could not start your session."
            });
        }

        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        const activityMessage =
            statusCode === 201
                ? `${user.name} created an account`
                : `${user.name} signed in`;

        recordActivity(
            req,
            "auth",
            activityMessage
        );

        res.status(statusCode).json({
            message,
            user: req.session.user
        });
    });
}


/* ========================================
   ACTIVITY HELPER
======================================== */

function recordActivity(req, type, message) {
    const activity = readJsonFile(
        activityFile,
        []
    );

    const entry = {
        id: Date.now(),
        type,
        message,

        userName:
            req.session.user?.name ||
            "System",

        userRole:
            req.session.user?.role ||
            "system",

        createdAt:
            new Date().toISOString()
    };

    activity.unshift(entry);

    saveJsonFile(
        activityFile,
        activity.slice(0, 100)
    );

    return entry;
}


/* ========================================
   REGISTER
======================================== */

app.post(
    "/api/auth/register",
    authLimiter,
    async (req, res, next) => {
        try {
            const name = String(
                req.body.name || ""
            ).trim();

            const email = String(
                req.body.email || ""
            )
                .trim()
                .toLowerCase();

            const password = String(
                req.body.password || ""
            );

            if (!name || !email || !password) {
                return res.status(400).json({
                    message:
                        "Name, email, and password are required."
                });
            }

            if (
                name.length < 2 ||
                name.length > 100
            ) {
                return res.status(400).json({
                    message:
                        "Name must be between 2 and 100 characters."
                });
            }

            if (!isValidEmail(email)) {
                return res.status(400).json({
                    message:
                        "Enter a valid email address."
                });
            }

            if (password.length < 8) {
                return res.status(400).json({
                    message:
                        "Password must be at least 8 characters."
                });
            }

            const existingUser =
                await pool.query(
                    `
                        SELECT id
                        FROM users
                        WHERE email = $1
                    `,
                    [email]
                );

            if (existingUser.rowCount > 0) {
                return res.status(409).json({
                    message:
                        "An account with this email already exists."
                });
            }

            const passwordHash =
                await bcrypt.hash(
                    password,
                    12
                );

            const result =
                await pool.query(
                    `
                        INSERT INTO users (
                            name,
                            email,
                            password_hash,
                            role
                        )
                        VALUES ($1, $2, $3, 'member')

                        RETURNING
                            id,
                            name,
                            email,
                            role
                    `,
                    [
                        name,
                        email,
                        passwordHash
                    ]
                );

            startUserSession(
                req,
                res,
                result.rows[0],
                201,
                "Account created successfully."
            );

        } catch (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    message:
                        "An account with this email already exists."
                });
            }

            next(error);
        }
    }
);


/* ========================================
   LOGIN
======================================== */

app.post(
    "/api/auth/login",
    authLimiter,
    async (req, res, next) => {
        try {
            const email = String(
                req.body.email || ""
            )
                .trim()
                .toLowerCase();

            const password = String(
                req.body.password || ""
            );

            if (!email || !password) {
                return res.status(400).json({
                    message:
                        "Email and password are required."
                });
            }

            const result =
                await pool.query(
                    `
                        SELECT
                            id,
                            name,
                            email,
                            password_hash,
                            role

                        FROM users

                        WHERE email = $1
                    `,
                    [email]
                );

            if (result.rowCount === 0) {
                return res.status(401).json({
                    message:
                        "Incorrect email or password."
                });
            }

            const user = result.rows[0];

            const passwordMatches =
                await bcrypt.compare(
                    password,
                    user.password_hash
                );

            if (!passwordMatches) {
                return res.status(401).json({
                    message:
                        "Incorrect email or password."
                });
            }

            startUserSession(
                req,
                res,
                user,
                200,
                "Login successful."
            );

        } catch (error) {
            next(error);
        }
    }
);


/* ========================================
   LOGOUT
======================================== */

app.post(
    "/api/auth/logout",
    requireAuth,
    (req, res) => {
        const userName =
            req.session.user.name;

        recordActivity(
            req,
            "auth",
            `${userName} signed out`
        );

        req.session.destroy((error) => {
            if (error) {
                console.error(
                    "Logout error:",
                    error
                );

                return res.status(500).json({
                    message:
                        "Could not sign out."
                });
            }

            res.clearCookie("orbit.sid");

            res.json({
                message:
                    "Signed out successfully."
            });
        });
    }
);


app.get("/api/auth/me", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            message:
                "Not signed in."
        });
    }

    res.json({
        user: req.session.user
    });
});


/* ========================================
   PAGE ROUTES
======================================== */

app.get("/login", (req, res) => {
    if (req.session.user) {
        return res.redirect("/");
    }

    res.sendFile(
        path.join(
            publicFolder,
            "login.html"
        )
    );
});


app.get("/signup", (req, res) => {
    if (req.session.user) {
        return res.redirect("/");
    }

    res.sendFile(
        path.join(
            publicFolder,
            "signup.html"
        )
    );
});


app.get("/", (req, res) => {
    if (!req.session.user) {
        return res.redirect("/login");
    }

    res.sendFile(
        path.join(
            publicFolder,
            "index.html"
        )
    );
});


app.get("/index.html", (req, res) => {
    if (!req.session.user) {
        return res.redirect("/login");
    }

    res.sendFile(
        path.join(
            publicFolder,
            "index.html"
        )
    );
});


app.use(
    express.static(
        publicFolder,
        {
            index: false
        }
    )
);


/* ========================================
   HEALTH CHECK
======================================== */

app.get(
    "/api/health",
    async (req, res) => {
        try {
            await pool.query("SELECT 1");

            res.json({
                status: "ok",
                database: "connected",
                timestamp:
                    new Date().toISOString()
            });

        } catch (error) {
            res.status(503).json({
                status: "error",
                database: "disconnected",
                timestamp:
                    new Date().toISOString()
            });
        }
    }
);


/* ========================================
   CURRENT USER
======================================== */

app.get(
    "/api/user",
    requireAuth,
    (req, res) => {
        res.json({
            user:
                req.session.user,

            permissions: {
                canCreateProjects:
                    req.session.user.role ===
                    "admin",

                canEditProjects: [
                    "admin",
                    "member"
                ].includes(
                    req.session.user.role
                ),

                canDeleteProjects:
                    req.session.user.role ===
                    "admin",

                canManageTeam:
                    req.session.user.role ===
                    "admin",

                canManageSettings:
                    req.session.user.role ===
                    "admin"
            }
        });
    }
);


/* ========================================
   PROJECTS - READ
======================================== */

app.get(
    "/api/projects",
    requireAuth,
    (req, res) => {
        const projects =
            readJsonFile(
                projectsFile,
                []
            );

        res.json(projects);
    }
);


/* ========================================
   PROJECTS - CREATE
======================================== */

app.post(
    "/api/projects",
    requireAdmin,
    (req, res) => {
        const name = String(
            req.body.name || ""
        ).trim();

        const description = String(
            req.body.description || ""
        ).trim();

        if (name.length < 2) {
            return res.status(400).json({
                message:
                    "Project name must be at least 2 characters."
            });
        }

        const projects =
            readJsonFile(
                projectsFile,
                []
            );

        const newProject = {
            id: Date.now(),
            name,

            description:
                description ||
                "New project",

            status:
                "In progress"
        };

        projects.unshift(newProject);

        saveJsonFile(
            projectsFile,
            projects
        );

        recordActivity(
            req,
            "project",
            `${req.session.user.name} created ${newProject.name}`
        );

        res.status(201).json(
            newProject
        );
    }
);


/* ========================================
   PROJECTS - UPDATE
======================================== */

app.put(
    "/api/projects/:id",
    canManageProjects,
    (req, res) => {
        const projectId =
            Number(req.params.id);

        const name = String(
            req.body.name || ""
        ).trim();

        const description = String(
            req.body.description || ""
        ).trim();

        const status = String(
            req.body.status || ""
        ).trim();

        const allowedStatuses = [
            "In progress",
            "In review",
            "Completed"
        ];

        if (!name) {
            return res.status(400).json({
                message:
                    "Project name is required."
            });
        }

        if (
            !allowedStatuses.includes(
                status
            )
        ) {
            return res.status(400).json({
                message:
                    "Invalid project status."
            });
        }

        const projects =
            readJsonFile(
                projectsFile,
                []
            );

        const projectIndex =
            projects.findIndex(
                (project) =>
                    Number(project.id) ===
                    projectId
            );

        if (projectIndex === -1) {
            return res.status(404).json({
                message:
                    "Project not found."
            });
        }

        const updatedProject = {
            ...projects[projectIndex],
            name,

            description:
                description ||
                "New project",

            status
        };

        projects[projectIndex] =
            updatedProject;

        saveJsonFile(
            projectsFile,
            projects
        );

        recordActivity(
            req,
            "project",
            `${req.session.user.name} updated ${updatedProject.name}`
        );

        res.json(updatedProject);
    }
);


/* ========================================
   PROJECTS - DELETE
======================================== */

app.delete(
    "/api/projects/:id",
    requireAdmin,
    (req, res) => {
        const projectId =
            Number(req.params.id);

        const projects =
            readJsonFile(
                projectsFile,
                []
            );

        const projectIndex =
            projects.findIndex(
                (project) =>
                    Number(project.id) ===
                    projectId
            );

        if (projectIndex === -1) {
            return res.status(404).json({
                message:
                    "Project not found."
            });
        }

        const deletedProject =
            projects[projectIndex];

        projects.splice(
            projectIndex,
            1
        );

        saveJsonFile(
            projectsFile,
            projects
        );

        recordActivity(
            req,
            "project",
            `${req.session.user.name} deleted ${deletedProject.name}`
        );

        res.json({
            message:
                "Project deleted successfully.",

            project:
                deletedProject
        });
    }
);


/* ========================================
   TEAM - READ
======================================== */

app.get(
    "/api/team",
    requireAuth,
    (req, res) => {
        const team =
            readJsonFile(
                teamFile,
                []
            );

        res.json(team);
    }
);


/* ========================================
   TEAM - CREATE
======================================== */

app.post(
    "/api/team",
    requireAdmin,
    (req, res) => {
        const name = String(
            req.body.name || ""
        ).trim();

        const role = String(
            req.body.role || ""
        ).trim();

        if (!name || !role) {
            return res.status(400).json({
                message:
                    "Team member name and role are required."
            });
        }

        const team =
            readJsonFile(
                teamFile,
                []
            );

        const newMember = {
            id: Date.now(),
            name,
            role,

            initials:
                createInitials(name)
        };

        team.push(newMember);

        saveJsonFile(
            teamFile,
            team
        );

        recordActivity(
            req,
            "team",
            `${req.session.user.name} added ${newMember.name} to the team`
        );

        res.status(201).json(
            newMember
        );
    }
);


/* ========================================
   TEAM - UPDATE
======================================== */

app.put(
    "/api/team/:id",
    requireAdmin,
    (req, res) => {
        const memberId =
            Number(req.params.id);

        const name = String(
            req.body.name || ""
        ).trim();

        const role = String(
            req.body.role || ""
        ).trim();

        if (!name || !role) {
            return res.status(400).json({
                message:
                    "Team member name and role are required."
            });
        }

        const team =
            readJsonFile(
                teamFile,
                []
            );

        const memberIndex =
            team.findIndex(
                (member) =>
                    Number(member.id) ===
                    memberId
            );

        if (memberIndex === -1) {
            return res.status(404).json({
                message:
                    "Team member not found."
            });
        }

        const updatedMember = {
            ...team[memberIndex],
            name,
            role,

            initials:
                createInitials(name)
        };

        team[memberIndex] =
            updatedMember;

        saveJsonFile(
            teamFile,
            team
        );

        recordActivity(
            req,
            "team",
            `${req.session.user.name} updated ${updatedMember.name}`
        );

        res.json(updatedMember);
    }
);


/* ========================================
   TEAM - DELETE
======================================== */

app.delete(
    "/api/team/:id",
    requireAdmin,
    (req, res) => {
        const memberId =
            Number(req.params.id);

        const team =
            readJsonFile(
                teamFile,
                []
            );

        const memberIndex =
            team.findIndex(
                (member) =>
                    Number(member.id) ===
                    memberId
            );

        if (memberIndex === -1) {
            return res.status(404).json({
                message:
                    "Team member not found."
            });
        }

        const deletedMember =
            team[memberIndex];

        team.splice(
            memberIndex,
            1
        );

        saveJsonFile(
            teamFile,
            team
        );

        recordActivity(
            req,
            "team",
            `${req.session.user.name} removed ${deletedMember.name} from the team`
        );

        res.json({
            message:
                "Team member removed successfully.",

            member:
                deletedMember
        });
    }
);


/* ========================================
   SETTINGS - READ
======================================== */

app.get(
    "/api/settings",
    requireAuth,
    (req, res) => {
        const settings =
            readJsonFile(
                settingsFile,
                defaultSettings
            );

        res.json(settings);
    }
);


/* ========================================
   SETTINGS - UPDATE
======================================== */

app.put(
    "/api/settings",
    requireAdmin,
    (req, res) => {
        const workspaceName =
            String(
                req.body.workspaceName ||
                ""
            ).trim();

        const displayName =
            String(
                req.body.displayName ||
                ""
            ).trim();

        if (!workspaceName || !displayName) {
            return res.status(400).json({
                message:
                    "Workspace name and display name are required."
            });
        }

        const updatedSettings = {
            workspaceName,
            displayName,

            emailNotifications:
                Boolean(
                    req.body.emailNotifications
                ),

            projectUpdates:
                Boolean(
                    req.body.projectUpdates
                ),

            weeklySummary:
                Boolean(
                    req.body.weeklySummary
                )
        };

        saveJsonFile(
            settingsFile,
            updatedSettings
        );

        recordActivity(
            req,
            "settings",
            `${req.session.user.name} updated workspace settings`
        );

        res.json(updatedSettings);
    }
);


/* ========================================
   ACTIVITY
======================================== */

app.get(
    "/api/activity",
    requireAuth,
    (req, res) => {
        const activity =
            readJsonFile(
                activityFile,
                []
            );

        res.json(activity);
    }
);


/* ========================================
   API 404
======================================== */

app.use("/api", (req, res) => {
    res.status(404).json({
        message:
            "API route not found."
    });
});


/* ========================================
   ERROR HANDLER
======================================== */

app.use((error, req, res, next) => {
    console.error(
        "Unexpected server error:",
        error
    );

    res.status(500).json({
        message:
            "An unexpected server error occurred."
    });
});


/* ========================================
   START SERVER
======================================== */

async function startServer() {
    try {
        await initializeDatabase();

        app.listen(
            PORT,
            "0.0.0.0",
            () => {
                console.log(
                    `Server running on port ${PORT}`
                );

                console.log(
                    "PostgreSQL connected."
                );

                console.log(
                    "Admin login: admin@orbit.com / Admin123!"
                );

                console.log(
                    "Member login: member@orbit.com / Member123!"
                );
            }
        );

    } catch (error) {
        console.error(
            "Could not start server:",
            error
        );

        process.exit(1);
    }
}

startServer();