const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

// Location of projects.json
const projectsFile = path.join(__dirname, "projects.json");

// Allow JSON data from the frontend
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));


/* ========================================
   READ PROJECTS
======================================== */

function readProjects() {
    try {
        const data = fs.readFileSync(projectsFile, "utf8");
        return JSON.parse(data);
    } catch (error) {
        console.error("Could not read projects:", error);
        return [];
    }
}


/* ========================================
   SAVE PROJECTS
======================================== */

function saveProjects(projects) {
    fs.writeFileSync(
        projectsFile,
        JSON.stringify(projects, null, 2),
        "utf8"
    );
}


/* ========================================
   GET ALL PROJECTS
======================================== */

app.get("/api/projects", (req, res) => {
    const projects = readProjects();

    res.json(projects);
});


/* ========================================
   CREATE NEW PROJECT
======================================== */

app.post("/api/projects", (req, res) => {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({
            message: "Project name is required."
        });
    }

    const projects = readProjects();

    const newProject = {
        id: Date.now(),
        name: name.trim(),
        description: description?.trim() || "New project",
        status: "In progress"
    };

    projects.unshift(newProject);

    saveProjects(projects);

    res.status(201).json(newProject);
});


/* ========================================
   START SERVER
======================================== */

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});