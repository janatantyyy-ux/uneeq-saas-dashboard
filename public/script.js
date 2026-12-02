document.addEventListener("DOMContentLoaded", () => {
    const navItems = document.querySelectorAll(".nav-item");
    const projectList = document.querySelector(".project-list");
    const newProjectButton = document.querySelector(".primary-btn");
    const searchButton = document.querySelector(
        ".top-actions .icon-btn:first-child"
    );
    const notificationButton = document.querySelector(".notification");
    const viewAllButton = document.querySelector(".text-btn");
    const profileButton = document.querySelector(
        ".sidebar-profile button"
    );
    /* =====================================
   LOAD PROJECTS FROM BACKEND
===================================== */

async function loadProjects() {
    try {
        const response = await fetch("/api/projects");

        if (!response.ok) {
            throw new Error("Could not load projects.");
        }

        const projects = await response.json();

        projectList.innerHTML = "";

        projects.forEach((project) => {
            addProjectToScreen(project, false);
        });

        updateProjectCount();

    } catch (error) {
        console.error("Error loading projects:", error);
        alert("Projects could not be loaded.");
    }
}

loadProjects();

    /* =====================================
       SIDEBAR
    ===================================== */

    navItems.forEach((item) => {
        item.addEventListener("click", (event) => {
            event.preventDefault();

            navItems.forEach((navItem) => {
                navItem.classList.remove("active");
            });

            item.classList.add("active");

            const sectionName = item.textContent.trim();

            if (sectionName === "Overview") {
                document.querySelector(".topbar")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

            if (sectionName === "Projects") {
                document.querySelector(".projects-panel")?.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }

            if (sectionName === "Activity") {
                document.querySelector(".activity-panel")?.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }

            if (sectionName === "Team") {
                alert("The Team section will be added next.");
            }

            if (sectionName === "Settings") {
                alert("The Settings section will be added next.");
            }
        });
    });


    /* =====================================
       NEW PROJECT + API
    ===================================== */

    newProjectButton?.addEventListener("click", async () => {
        const projectName = prompt("Enter the project name:");

        if (!projectName?.trim()) {
            return;
        }

        const description = prompt(
            "Enter a short project description:"
        );

        try {
            const response = await fetch("/api/projects", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: projectName.trim(),
                    description: description?.trim() || "New project"
                })
            });

            if (!response.ok) {
                throw new Error("Could not create project.");
            }

            const newProject = await response.json();

            addProjectToScreen(newProject);

        } catch (error) {
            console.error(error);

            alert(
                "The project could not be created. Make sure the server is running."
            );
        }
    });


    /* =====================================
       ADD PROJECT TO DASHBOARD
    ===================================== */

    function addProjectToScreen(project, highlight = true) {
        if (!projectList) {
            return;
        }

        const row = document.createElement("div");
        row.className = "project-row";

        const safeName = escapeHTML(project.name);
        const safeDescription = escapeHTML(
            project.description || "New project"
        );

        const firstLetter = safeName
            .charAt(0)
            .toUpperCase();

        row.innerHTML = `
            <div class="project-identity">

                <div class="project-logo violet">
                    ${firstLetter}
                </div>

                <div>
                    <strong>${safeName}</strong>
                    <span>${safeDescription}</span>
                </div>

            </div>

            <div class="project-members">
                <span>JH</span>
            </div>

            <div class="project-status">
                <span class="status active-status">
                    In progress
                </span>
            </div>

            <span class="project-date">
                Today
            </span>
        `;

        projectList.prepend(row);

        updateProjectCount();

        if (highlight) {
    row.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    row.style.background = "#f0edff";

    setTimeout(() => {
        row.style.background = "";
    }, 1500);
}
    }


    /* =====================================
       SEARCH
    ===================================== */

    searchButton?.addEventListener("click", () => {
        const searchTerm = prompt("Search projects:");

        if (!searchTerm?.trim()) {
            return;
        }

        const rows = document.querySelectorAll(".project-row");
        let found = false;

        rows.forEach((row) => {
            const projectName = row.querySelector(
                ".project-identity strong"
            );

            const matches = projectName?.textContent
                .toLowerCase()
                .includes(searchTerm.trim().toLowerCase());

            row.style.display = matches ? "grid" : "none";

            if (matches) {
                found = true;
            }
        });

        if (!found) {
            alert("No matching project found.");

            rows.forEach((row) => {
                row.style.display = "grid";
            });

            return;
        }

        document.querySelector(".projects-panel")?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        if (viewAllButton) {
            viewAllButton.textContent = "Show all →";
        }
    });


    /* =====================================
       VIEW ALL
    ===================================== */

    viewAllButton?.addEventListener("click", () => {
        const rows = document.querySelectorAll(".project-row");

        rows.forEach((row) => {
            row.style.display = "grid";
        });

        viewAllButton.textContent = "All projects shown ✓";

        setTimeout(() => {
            viewAllButton.textContent = "View all →";
        }, 1800);
    });


    /* =====================================
       NOTIFICATIONS
    ===================================== */

    notificationButton?.addEventListener("click", () => {
        alert("You're all caught up! No new notifications.");
    });


    /* =====================================
       PROFILE BUTTON
    ===================================== */

    profileButton?.addEventListener("click", () => {
        alert("Profile settings will be added next.");
    });


    /* =====================================
       HELPERS
    ===================================== */

    function updateProjectCount() {
        const totalProjects = document.querySelector(
            ".stat-card:first-child h2"
        );

        if (totalProjects) {
            totalProjects.textContent =
                document.querySelectorAll(".project-row").length;
        }
    }

    function escapeHTML(text) {
        const element = document.createElement("div");
        element.textContent = text;
        return element.innerHTML;
    }
});