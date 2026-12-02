document.addEventListener("DOMContentLoaded", async () => {
    /* =====================================
       ELEMENTS
    ===================================== */

    const navItems = document.querySelectorAll(".nav-item");
    const projectList = document.querySelector(".project-list");
    const teamGrid = document.querySelector(".team-grid");
    const activityList = document.querySelector(".activity-list");

    const newProjectButton = document.querySelector(".primary-btn");
    const searchButton = document.querySelector(".search-button");
    const notificationButton = document.querySelector(".notification");
    const viewAllButton = document.querySelector(".text-btn");
    const logoutButton = document.querySelector(".logout-btn");
    const inviteButton = document.querySelector(".invite-btn");
    const saveSettingsButton = document.querySelector(".save-settings-btn");

    const refreshActivityButton = document.querySelector(
        ".refresh-activity-btn"
    );

    const filterButtons = document.querySelectorAll(".filter-btn");
    const previousButton = document.querySelector(".prev-page");
    const nextButton = document.querySelector(".next-page");
    const pageInfo = document.querySelector(".page-info");

    const projectEmptyState = document.querySelector(
        ".project-empty-state"
    );

    const teamEmptyState = document.querySelector(
        ".team-empty-state"
    );

    const activityEmptyState = document.querySelector(
        ".activity-empty-state"
    );

    const currentUserName = document.getElementById(
        "current-user-name"
    );

    const currentUserRole = document.getElementById(
        "current-user-role"
    );

    const currentUserAvatar = document.getElementById(
        "current-user-avatar"
    );

    const roleBadge = document.getElementById("role-badge");
    const dashboardGreeting = document.getElementById(
        "dashboard-greeting"
    );


    /* =====================================
       APP STATE
    ===================================== */

    let currentUser = null;

    let permissions = {
        canCreateProjects: false,
        canEditProjects: false,
        canDeleteProjects: false,
        canManageTeam: false,
        canManageSettings: false
    };

    let projects = [];
    let currentPage = 1;
    let currentFilter = "All";
    let currentSearch = "";

    const projectsPerPage = 3;


    /* =====================================
       GENERAL HELPERS
    ===================================== */

    function escapeHTML(value) {
        const element = document.createElement("div");
        element.textContent = String(value ?? "");
        return element.innerHTML;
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


    function showToast(message, type = "info") {
        const container = document.getElementById("toast-container");

        if (!container) {
            console.log(message);
            return;
        }

        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;

        const icons = {
            success: "✓",
            error: "!",
            warning: "⚠",
            info: "i"
        };

        const icon = document.createElement("span");
        icon.className = "toast-icon";
        icon.textContent = icons[type] || icons.info;

        const text = document.createElement("span");
        text.textContent = message;

        toast.appendChild(icon);
        toast.appendChild(text);
        container.appendChild(toast);

        window.setTimeout(() => {
            toast.remove();
        }, 3500);
    }


    async function apiFetch(url, options = {}) {
        const response = await fetch(url, options);

        if (response.status === 401) {
            window.location.href = "/login";

            throw new Error(
                "Your session expired. Please sign in again."
            );
        }

        return response;
    }


    async function readResponse(response) {
        let result = {};

        try {
            result = await response.json();
        } catch (error) {
            result = {};
        }

        if (!response.ok) {
            throw new Error(
                result.message ||
                `Request failed with status ${response.status}.`
            );
        }

        return result;
    }


    function formatActivityTime(value) {
        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Recently";
        }

        return date.toLocaleString();
    }


    /* =====================================
       AUTHENTICATION
    ===================================== */

    async function loadCurrentUser() {
        try {
            const response = await apiFetch("/api/user");
            const result = await readResponse(response);

            currentUser = result.user;
            permissions = result.permissions;

            applyCurrentUser();
            applyPermissions();

            return true;
        } catch (error) {
            console.error("Authentication error:", error);
            return false;
        }
    }


    function applyCurrentUser() {
        if (!currentUser) {
            return;
        }

        const displayRole =
            currentUser.role === "admin"
                ? "Administrator"
                : "Member";

        if (currentUserName) {
            currentUserName.textContent = currentUser.name;
        }

        if (currentUserRole) {
            currentUserRole.textContent = displayRole;
        }

        if (currentUserAvatar) {
            currentUserAvatar.textContent = createInitials(
                currentUser.name
            );
        }

        if (roleBadge) {
            roleBadge.textContent = displayRole;
            roleBadge.classList.remove("admin", "member");
            roleBadge.classList.add(currentUser.role);
        }

        if (dashboardGreeting) {
            const firstName = currentUser.name
                .trim()
                .split(/\s+/)[0];

            dashboardGreeting.textContent =
                `Good to see you, ${firstName}.`;
        }
    }


    function applyPermissions() {
        document.querySelectorAll(".admin-only").forEach((element) => {
            element.classList.toggle(
                "permission-hidden",
                currentUser?.role !== "admin"
            );
        });

        const memberMessage = document.querySelector(".member-only");

        if (memberMessage) {
            memberMessage.hidden = currentUser?.role === "admin";
        }

        const settingsSection = document.getElementById(
            "settings-section"
        );

        if (settingsSection) {
            settingsSection.classList.toggle(
                "is-readonly",
                !permissions.canManageSettings
            );
        }

        [
            "workspace-name",
            "display-name",
            "email-notifications",
            "project-updates",
            "weekly-summary"
        ].forEach((id) => {
            const input = document.getElementById(id);

            if (input) {
                input.disabled = !permissions.canManageSettings;
            }
        });
    }


    /* =====================================
       PROJECTS: LOAD AND RENDER
    ===================================== */

    async function loadProjects() {
        try {
            const response = await apiFetch("/api/projects");
            projects = await readResponse(response);

            updateDashboardStats();
            renderProjects();
        } catch (error) {
            console.error("Project loading error:", error);

            showToast(
                error.message || "Projects could not be loaded.",
                "error"
            );
        }
    }


    function getFilteredProjects() {
        const searchValue = currentSearch.toLowerCase();

        return projects.filter((project) => {
            const matchesStatus =
                currentFilter === "All" ||
                project.status === currentFilter;

            const matchesSearch =
                !currentSearch ||
                String(project.name || "")
                    .toLowerCase()
                    .includes(searchValue) ||
                String(project.description || "")
                    .toLowerCase()
                    .includes(searchValue);

            return matchesStatus && matchesSearch;
        });
    }


    function renderProjects() {
        if (!projectList) {
            return;
        }

        projectList.innerHTML = "";

        const filteredProjects = getFilteredProjects();

        const totalPages = Math.max(
            1,
            Math.ceil(filteredProjects.length / projectsPerPage)
        );

        if (currentPage > totalPages) {
            currentPage = totalPages;
        }

        const startIndex = (currentPage - 1) * projectsPerPage;

        const pageProjects = filteredProjects.slice(
            startIndex,
            startIndex + projectsPerPage
        );

        pageProjects.forEach(addProjectToScreen);

        if (projectEmptyState) {
            projectEmptyState.hidden =
                filteredProjects.length !== 0;
        }

        if (pageInfo) {
            pageInfo.textContent =
                `Page ${currentPage} of ${totalPages}`;
        }

        if (previousButton) {
            previousButton.disabled =
                currentPage <= 1 ||
                filteredProjects.length === 0;
        }

        if (nextButton) {
            nextButton.disabled =
                currentPage >= totalPages ||
                filteredProjects.length === 0;
        }
    }


    function addProjectToScreen(project) {
        if (!projectList) {
            return;
        }

        const row = document.createElement("div");
        row.className = "project-row";
        row.dataset.projectId = project.id;

        let statusClass = "active-status";

        if (project.status === "In review") {
            statusClass = "review-status";
        }

        if (project.status === "Completed") {
            statusClass = "completed-status";
        }

        const firstLetter = String(project.name || "P")
            .charAt(0)
            .toUpperCase();

        const editButton = permissions.canEditProjects
            ? `
                <button
                    class="edit-project-btn"
                    type="button"
                >
                    Edit
                </button>
            `
            : "";

        const deleteButton = permissions.canDeleteProjects
            ? `
                <button
                    class="delete-project-btn"
                    type="button"
                >
                    Delete
                </button>
            `
            : "";

        row.innerHTML = `
            <div class="project-identity">
                <div class="project-logo">
                    ${escapeHTML(firstLetter)}
                </div>

                <div>
                    <strong>${escapeHTML(project.name)}</strong>

                    <span>
                        ${escapeHTML(
                            project.description || "New project"
                        )}
                    </span>
                </div>
            </div>

            <div class="project-members">
                <span>
                    ${escapeHTML(
                        createInitials(currentUser?.name || "User")
                    )}
                </span>
            </div>

            <div class="project-status">
                <span class="status ${statusClass}">
                    ${escapeHTML(
                        project.status || "In progress"
                    )}
                </span>
            </div>

            <div class="project-actions">
                ${editButton}
                ${deleteButton}
            </div>
        `;

        row.querySelector(".edit-project-btn")
            ?.addEventListener("click", () => {
                editProject(project);
            });

        row.querySelector(".delete-project-btn")
            ?.addEventListener("click", () => {
                deleteProject(project);
            });

        projectList.appendChild(row);
    }


    /* =====================================
       PROJECTS: CREATE
    ===================================== */

    newProjectButton?.addEventListener("click", async () => {
        if (!permissions.canCreateProjects) {
            showToast(
                "Only administrators can create projects.",
                "warning"
            );

            return;
        }

        const name = prompt("Enter the project name:");

        if (name === null) {
            return;
        }

        if (name.trim().length < 2) {
            showToast(
                "Project name must be at least 2 characters.",
                "warning"
            );

            return;
        }

        const description = prompt(
            "Enter a short project description:"
        );

        if (description === null) {
            return;
        }

        try {
            const response = await apiFetch("/api/projects", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: name.trim(),
                    description:
                        description.trim() || "New project"
                })
            });

            const result = await readResponse(response);

            projects.unshift(result);

            resetProjectView();
            updateDashboardStats();
            renderProjects();

            await loadActivity();

            showToast(
                `"${result.name}" was created successfully.`,
                "success"
            );
        } catch (error) {
            showToast(error.message, "error");
        }
    });


    /* =====================================
       PROJECTS: UPDATE
    ===================================== */

    async function editProject(project) {
        if (!permissions.canEditProjects) {
            showToast(
                "You do not have permission to edit projects.",
                "warning"
            );

            return;
        }

        const name = prompt("Project name:", project.name);

        if (name === null) {
            return;
        }

        if (name.trim().length < 2) {
            showToast(
                "Project name must be at least 2 characters.",
                "warning"
            );

            return;
        }

        const description = prompt(
            "Project description:",
            project.description || ""
        );

        if (description === null) {
            return;
        }

        const statusInput = prompt(
            "Enter: In progress, In review, or Completed",
            project.status || "In progress"
        );

        if (statusInput === null) {
            return;
        }

        const status = statusInput.trim();

        const allowedStatuses = [
            "In progress",
            "In review",
            "Completed"
        ];

        if (!allowedStatuses.includes(status)) {
            showToast(
                "Status must be In progress, In review, or Completed.",
                "warning"
            );

            return;
        }

        try {
            const response = await apiFetch(
                `/api/projects/${project.id}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: name.trim(),
                        description:
                            description.trim() || "New project",
                        status
                    })
                }
            );

            const result = await readResponse(response);

            const index = projects.findIndex(
                (item) =>
                    Number(item.id) === Number(project.id)
            );

            if (index !== -1) {
                projects[index] = result;
            }

            updateDashboardStats();
            renderProjects();

            await loadActivity();

            showToast(
                `"${result.name}" was updated successfully.`,
                "success"
            );
        } catch (error) {
            showToast(error.message, "error");
        }
    }


    /* =====================================
       PROJECTS: DELETE
    ===================================== */

    async function deleteProject(project) {
        if (!permissions.canDeleteProjects) {
            showToast(
                "Only administrators can delete projects.",
                "warning"
            );

            return;
        }

        const confirmed = confirm(
            `Delete "${project.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await apiFetch(
                `/api/projects/${project.id}`,
                {
                    method: "DELETE"
                }
            );

            await readResponse(response);

            projects = projects.filter(
                (item) =>
                    Number(item.id) !== Number(project.id)
            );

            updateDashboardStats();
            renderProjects();

            await loadActivity();

            showToast(
                `"${project.name}" was deleted.`,
                "success"
            );
        } catch (error) {
            showToast(error.message, "error");
        }
    }


    /* =====================================
       PROJECT SEARCH / FILTER / PAGINATION
    ===================================== */

    searchButton?.addEventListener("click", () => {
        const searchTerm = prompt(
            "Search by project name or description:",
            currentSearch
        );

        if (searchTerm === null) {
            return;
        }

        currentSearch = searchTerm.trim();
        currentPage = 1;

        renderProjects();

        const matches = getFilteredProjects();

        if (currentSearch && matches.length === 0) {
            showToast(
                `No projects found for "${currentSearch}".`,
                "warning"
            );
        } else if (currentSearch) {
            showToast(
                `${matches.length} matching project${matches.length === 1 ? "" : "s"} found.`,
                "success"
            );
        } else {
            showToast("Search cleared.", "info");
        }
    });


    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            currentFilter = button.dataset.status || "All";
            currentPage = 1;

            filterButtons.forEach((filterButton) => {
                filterButton.classList.remove("active");
            });

            button.classList.add("active");

            renderProjects();
        });
    });


    previousButton?.addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage -= 1;
            renderProjects();
        }
    });


    nextButton?.addEventListener("click", () => {
        const totalPages = Math.ceil(
            getFilteredProjects().length / projectsPerPage
        );

        if (currentPage < totalPages) {
            currentPage += 1;
            renderProjects();
        }
    });


    viewAllButton?.addEventListener("click", () => {
        resetProjectView();
        renderProjects();

        showToast(
            "Project filters have been reset.",
            "success"
        );
    });


    function resetProjectView() {
        currentFilter = "All";
        currentSearch = "";
        currentPage = 1;

        filterButtons.forEach((button) => {
            button.classList.toggle(
                "active",
                button.dataset.status === "All"
            );
        });
    }


    /* =====================================
       TEAM: LOAD AND RENDER
    ===================================== */

    async function loadTeam() {
        try {
            const response = await apiFetch("/api/team");
            const members = await readResponse(response);

            if (teamGrid) {
                teamGrid.innerHTML = "";
            }

            members.forEach((member, index) => {
                addMemberToScreen(member, index);
            });

            if (teamEmptyState) {
                teamEmptyState.hidden = members.length !== 0;
            }

            updateMemberCount(members.length);
        } catch (error) {
            console.error("Team loading error:", error);

            showToast(
                error.message || "Team members could not be loaded.",
                "error"
            );
        }
    }


    function addMemberToScreen(member, colorIndex = 0) {
        if (!teamGrid) {
            return;
        }

        const card = document.createElement("div");
        card.className = "team-card";

        const colorClasses = [
            "purple-member",
            "lavender-member",
            "orange-member",
            "green-member",
            "blue-member"
        ];

        const colorClass =
            colorClasses[colorIndex % colorClasses.length];

        const actions = permissions.canManageTeam
            ? `
                <div class="team-actions">
                    <button
                        class="edit-member-btn"
                        type="button"
                    >
                        Edit
                    </button>

                    <button
                        class="remove-member-btn"
                        type="button"
                    >
                        Remove
                    </button>
                </div>
            `
            : "";

        card.innerHTML = `
            <div class="team-avatar ${colorClass}">
                ${escapeHTML(
                    member.initials ||
                    createInitials(member.name)
                )}
            </div>

            <h3>${escapeHTML(member.name)}</h3>
            <p>${escapeHTML(member.role)}</p>

            <span class="member-status">
                ● Active
            </span>

            ${actions}
        `;

        card.querySelector(".edit-member-btn")
            ?.addEventListener("click", () => {
                editMember(member);
            });

        card.querySelector(".remove-member-btn")
            ?.addEventListener("click", () => {
                deleteMember(member);
            });

        teamGrid.appendChild(card);
    }


    /* =====================================
       TEAM: CREATE
    ===================================== */

    inviteButton?.addEventListener("click", async () => {
        if (!permissions.canManageTeam) {
            showToast(
                "Only administrators can manage the team.",
                "warning"
            );

            return;
        }

        const name = prompt("Enter the team member's name:");

        if (name === null) {
            return;
        }

        if (name.trim().length < 2) {
            showToast(
                "Team member name must be at least 2 characters.",
                "warning"
            );

            return;
        }

        const role = prompt("Enter their role:");

        if (role === null) {
            return;
        }

        if (!role.trim()) {
            showToast(
                "Team member role is required.",
                "warning"
            );

            return;
        }

        try {
            const response = await apiFetch("/api/team", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: name.trim(),
                    role: role.trim()
                })
            });

            const result = await readResponse(response);

            await loadTeam();
            await loadActivity();

            showToast(
                `${result.name} was added to the team.`,
                "success"
            );
        } catch (error) {
            showToast(error.message, "error");
        }
    });


    /* =====================================
       TEAM: UPDATE
    ===================================== */

    async function editMember(member) {
        if (!permissions.canManageTeam) {
            showToast(
                "Only administrators can manage the team.",
                "warning"
            );

            return;
        }

        const name = prompt(
            "Team member name:",
            member.name
        );

        if (name === null) {
            return;
        }

        if (name.trim().length < 2) {
            showToast(
                "Team member name must be at least 2 characters.",
                "warning"
            );

            return;
        }

        const role = prompt(
            "Team member role:",
            member.role
        );

        if (role === null) {
            return;
        }

        if (!role.trim()) {
            showToast(
                "Team member role is required.",
                "warning"
            );

            return;
        }

        try {
            const response = await apiFetch(
                `/api/team/${member.id}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: name.trim(),
                        role: role.trim()
                    })
                }
            );

            const result = await readResponse(response);

            await loadTeam();
            await loadActivity();

            showToast(
                `${result.name} was updated successfully.`,
                "success"
            );
        } catch (error) {
            showToast(error.message, "error");
        }
    }


    /* =====================================
       TEAM: DELETE
    ===================================== */

    async function deleteMember(member) {
        if (!permissions.canManageTeam) {
            showToast(
                "Only administrators can manage the team.",
                "warning"
            );

            return;
        }

        const confirmed = confirm(
            `Remove "${member.name}" from the team?`
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await apiFetch(
                `/api/team/${member.id}`,
                {
                    method: "DELETE"
                }
            );

            await readResponse(response);

            await loadTeam();
            await loadActivity();

            showToast(
                `${member.name} was removed from the team.`,
                "success"
            );
        } catch (error) {
            showToast(error.message, "error");
        }
    }


    /* =====================================
       SETTINGS: LOAD
    ===================================== */

    async function loadSettings() {
        try {
            const response = await apiFetch("/api/settings");
            const settings = await readResponse(response);

            const workspaceInput = document.getElementById(
                "workspace-name"
            );

            const displayInput = document.getElementById(
                "display-name"
            );

            const emailNotifications = document.getElementById(
                "email-notifications"
            );

            const projectUpdates = document.getElementById(
                "project-updates"
            );

            const weeklySummary = document.getElementById(
                "weekly-summary"
            );

            if (workspaceInput) {
                workspaceInput.value =
                    settings.workspaceName || "Orbit";
            }

            if (displayInput) {
                displayInput.value =
                    settings.displayName || "";
            }

            if (emailNotifications) {
                emailNotifications.checked = Boolean(
                    settings.emailNotifications
                );
            }

            if (projectUpdates) {
                projectUpdates.checked = Boolean(
                    settings.projectUpdates
                );
            }

            if (weeklySummary) {
                weeklySummary.checked = Boolean(
                    settings.weeklySummary
                );
            }

            const brandName = document.querySelector(".brand h2");

            if (brandName) {
                brandName.textContent =
                    settings.workspaceName || "Orbit";
            }
        } catch (error) {
            console.error("Settings loading error:", error);

            showToast(
                error.message || "Settings could not be loaded.",
                "error"
            );
        }
    }


    /* =====================================
       SETTINGS: SAVE
    ===================================== */

    saveSettingsButton?.addEventListener("click", async () => {
        if (!permissions.canManageSettings) {
            showToast(
                "Only administrators can change workspace settings.",
                "warning"
            );

            return;
        }

        const workspaceInput = document.getElementById(
            "workspace-name"
        );

        const displayInput = document.getElementById(
            "display-name"
        );

        const emailNotifications = document.getElementById(
            "email-notifications"
        );

        const projectUpdates = document.getElementById(
            "project-updates"
        );

        const weeklySummary = document.getElementById(
            "weekly-summary"
        );

        const workspaceName =
            workspaceInput?.value.trim() || "";

        const displayName =
            displayInput?.value.trim() || "";

        if (!workspaceName) {
            showToast(
                "Workspace name is required.",
                "warning"
            );

            return;
        }

        if (!displayName) {
            showToast(
                "Display name is required.",
                "warning"
            );

            return;
        }

        try {
            saveSettingsButton.disabled = true;
            saveSettingsButton.textContent = "Saving...";

            const response = await apiFetch("/api/settings", {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    workspaceName,
                    displayName,

                    emailNotifications: Boolean(
                        emailNotifications?.checked
                    ),

                    projectUpdates: Boolean(
                        projectUpdates?.checked
                    ),

                    weeklySummary: Boolean(
                        weeklySummary?.checked
                    )
                })
            });

            await readResponse(response);

            const brandName = document.querySelector(".brand h2");

            if (brandName) {
                brandName.textContent = workspaceName;
            }

            await loadActivity();

            showToast(
                "Settings saved successfully.",
                "success"
            );
        } catch (error) {
            showToast(error.message, "error");
        } finally {
            saveSettingsButton.disabled = false;
            saveSettingsButton.textContent = "Save changes";
        }
    });


    /* =====================================
       ACTIVITY
    ===================================== */

    async function loadActivity() {
        if (!activityList) {
            return;
        }

        try {
            const response = await apiFetch("/api/activity");
            const activity = await readResponse(response);

            activityList.innerHTML = "";

            const recentActivity = activity.slice(0, 6);

            if (activityEmptyState) {
                activityEmptyState.hidden =
                    recentActivity.length !== 0;
            }

            recentActivity.forEach((item) => {
                const row = document.createElement("div");
                row.className = "activity";

                const userName = item.userName || "System";

                let avatarClass = "lavender";

                if (item.type === "team") {
                    avatarClass = "mint";
                }

                if (item.type === "settings") {
                    avatarClass = "sky";
                }

                if (item.type === "auth") {
                    avatarClass = "peach";
                }

                row.innerHTML = `
                    <div class="activity-avatar ${avatarClass}">
                        ${escapeHTML(
                            createInitials(userName)
                        )}
                    </div>

                    <div>
                        <p>
                            ${escapeHTML(
                                item.message ||
                                "Workspace activity"
                            )}
                        </p>

                        <span>
                            ${escapeHTML(
                                formatActivityTime(
                                    item.createdAt
                                )
                            )}
                        </span>
                    </div>
                `;

                activityList.appendChild(row);
            });
        } catch (error) {
            console.error("Activity loading error:", error);

            activityList.innerHTML = "";

            showToast(
                error.message || "Activity could not be loaded.",
                "error"
            );
        }
    }


    refreshActivityButton?.addEventListener("click", async () => {
        await loadActivity();

        showToast(
            "Activity refreshed.",
            "success"
        );
    });


    /* =====================================
       DASHBOARD COUNTS
    ===================================== */

    function updateDashboardStats() {
        const totalElement = document.getElementById(
            "total-projects-count"
        );

        const completedElement = document.getElementById(
            "completed-projects-count"
        );

        const pendingElement = document.getElementById(
            "pending-projects-count"
        );

        if (totalElement) {
            totalElement.textContent = projects.length;
        }

        if (completedElement) {
            completedElement.textContent = projects.filter(
                (project) => project.status === "Completed"
            ).length;
        }

        if (pendingElement) {
            pendingElement.textContent = projects.filter(
                (project) => project.status === "In progress"
            ).length;
        }
    }


    function updateMemberCount(count) {
        const element = document.getElementById(
            "active-members-count"
        );

        if (element) {
            element.textContent = count;
        }
    }


    /* =====================================
       NAVIGATION
    ===================================== */

    navItems.forEach((item) => {
        item.addEventListener("click", (event) => {
            event.preventDefault();

            const sectionName = item.dataset.section;

            navItems.forEach((navItem) => {
                navItem.classList.remove("active");
            });

            item.classList.add("active");

            if (sectionName === "Overview") {
                window.scrollTo({
                    top: 0,
                    left: 0,
                    behavior: "smooth"
                });

                return;
            }

            const targets = {
                Projects: "#projects-section",
                Team: "#team-section",
                Activity: "#activity-section",
                Settings: "#settings-section"
            };

            const selector = targets[sectionName];

            if (selector) {
                document.querySelector(selector)?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    });


    /* =====================================
       NOTIFICATIONS
    ===================================== */

    notificationButton?.addEventListener("click", () => {
        showToast(
            "Recent workspace events are shown in Activity.",
            "info"
        );
    });


    /* =====================================
       LOGOUT
    ===================================== */

    logoutButton?.addEventListener("click", async () => {
        try {
            const response = await apiFetch(
                "/api/auth/logout",
                {
                    method: "POST"
                }
            );

            await readResponse(response);

            window.location.href = "/login";
        } catch (error) {
            showToast(
                error.message || "Could not sign out.",
                "error"
            );
        }
    });


    /* =====================================
       INITIAL APP LOAD
    ===================================== */

    const authenticated = await loadCurrentUser();

    if (!authenticated) {
        return;
    }

    await Promise.all([
        loadProjects(),
        loadTeam(),
        loadSettings(),
        loadActivity()
    ]);
});