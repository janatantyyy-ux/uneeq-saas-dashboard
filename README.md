# Orbit SaaS Dashboard

Orbit is a full-stack SaaS workspace dashboard built to demonstrate modern web development concepts including authentication, role-based access control, CRUD operations, API integration, filtering, pagination, validation, persistent data, and responsive design.

The application includes two user roles with different permissions and allows users to manage projects, team members, workspace settings, and activity through a Node.js and Express backend.

## Features

### Authentication and Access Control

- Secure login and logout system
- Session-based authentication
- Administrator and Member roles
- Role-based permissions
- Protected dashboard and API routes
- Login rate limiting
- Password hashing
- Session expiration handling

### Administrator Permissions

Administrators can:

- Create projects
- View projects
- Edit projects
- Delete projects
- Invite team members
- Edit team members
- Remove team members
- Update workspace settings
- View workspace activity

### Member Permissions

Members can:

- View projects
- Search and filter projects
- Use project pagination
- Edit projects
- View team members
- View workspace activity
- View workspace settings

Members cannot create or delete projects, manage team members, or modify workspace settings.

## Project Management

- Create projects
- View projects
- Edit project information
- Update project status
- Delete projects
- Search by project name or description
- Filter by:
  - All
  - In progress
  - In review
  - Completed
- Pagination
- Project empty states
- Persistent project data

## Team Management

- View team members
- Invite new members
- Edit member information
- Remove members
- Automatic initials generation
- Dynamic active-member counter
- Persistent team data

## Workspace Settings

- Change workspace name
- Change display name
- Email notification preferences
- Project update preferences
- Weekly summary preference
- Persistent settings
- Read-only settings for Member accounts

## Activity Tracking

Orbit records important workspace actions including:

- User login and logout
- Project creation
- Project updates
- Project deletion
- Team member creation
- Team member updates
- Team member removal
- Workspace setting changes

The Recent Activity section loads these events dynamically through the backend API.

## Dashboard

The dashboard includes:

- Total project count
- Active member count
- Completed project count
- Projects-in-progress count
- Recent projects
- Recent activity
- Team management
- Workspace settings
- Responsive sidebar navigation
- Role indicators
- Success, warning, information, and error notifications

## Validation and Error Handling

The application includes:

- Required-field validation
- Project status validation
- Invalid-login handling
- Permission errors
- API error handling
- Empty states
- Delete confirmations
- Toast notifications
- Login attempt rate limiting

## Technologies Used

### Frontend

- HTML5
- CSS3
- JavaScript
- DOM manipulation
- Fetch API
- Responsive CSS

### Backend

- Node.js
- Express.js
- express-session
- session-file-store
- bcryptjs
- Helmet
- express-rate-limit

### Data and Development Tools

- JSON data storage
- Git
- GitHub
- VS Code
- Railway deployment

## Project Structure

uneeq-saas-dashboard/

public/
- index.html
- login.html
- login.js
- script.js
- style.css

Data:
- projects.json
- team.json
- settings.json
- activity.json

Backend:
- server.js

Configuration:
- package.json
- package-lock.json
- .gitignore

Documentation:
- README.md

Runtime-generated authentication and session files are excluded from Git.

## API Endpoints

### Authentication

POST /api/auth/login

Logs a user into the application.

POST /api/auth/logout

Ends the authenticated user session.

GET /api/auth/me

Returns the currently authenticated user.

GET /api/user

Returns the current user and their application permissions.

### Projects

GET /api/projects

Returns all projects.

POST /api/projects

Creates a project. Administrator access is required.

PUT /api/projects/:id

Updates a project.

DELETE /api/projects/:id

Deletes a project. Administrator access is required.

### Team

GET /api/team

Returns all team members.

POST /api/team

Creates a team member. Administrator access is required.

PUT /api/team/:id

Updates a team member. Administrator access is required.

DELETE /api/team/:id

Removes a team member. Administrator access is required.

### Settings

GET /api/settings

Returns workspace settings.

PUT /api/settings

Updates workspace settings. Administrator access is required.

### Activity

GET /api/activity

Returns recent workspace activity.

### Health Check

GET /api/health

Returns the application health status.

## Demo Accounts

### Administrator

Email:

admin@orbit.com

Password:

Admin123!

### Member

Email:

member@orbit.com

Password:

Member123!

These accounts are intended only for demonstrating the application's role-based functionality.

## How to Run Locally

1. Clone the repository.

2. Open the project directory.

3. Install dependencies:

npm install

4. Start the server:

node server.js

5. Open:

http://localhost:3000

6. Sign in using either demo account.

## Security

The application demonstrates several backend security concepts including:

- Password hashing
- HTTP-only session cookies
- Session-based authentication
- Route protection
- Role-based authorization
- Login rate limiting
- Security headers
- Environment-variable support for the session secret

Authentication data and runtime session files are excluded from the Git repository.

For deployment, SESSION_SECRET should be configured as an environment variable rather than stored directly in the repository.

## Responsive Design

Orbit is designed to adapt across:

- Desktop
- Laptop
- Tablet
- Mobile

The sidebar, dashboard statistics, projects, team cards, settings, login page, and controls adapt to smaller screen sizes.

## Live Demo

Orbit is deployed on Railway.

Live application:

https://uneeq-saas-dashboard-production.up.railway.app

The deployed application supports the same authentication and role-based functionality as the local version.

### Demo Login

Administrator:

admin@orbit.com

Password:

Admin123!

Member:

member@orbit.com

Password:

Member123!
## Screenshots

Final screenshots will include:

1. Orbit login page
2. Administrator dashboard
3. Project management and filters
4. Team management
5. Workspace settings
6. Member role with restricted permissions

## Known Limitation

The current demonstration version stores application data in JSON files.

For a production application, a dedicated database would be preferable for durable, scalable data storage, especially when deploying to cloud environments where local filesystem storage may not be permanent.

## Future Improvements

Potential future improvements include:

- Migration from JSON storage to PostgreSQL or another database
- User registration
- Password reset functionality
- Email invitations
- More detailed task management
- Project assignment to specific members
- Advanced activity filtering
- Improved analytics and data visualization
- Automated tests
- More granular user permissions

## What I Practiced

While building Orbit, I practiced:

- Full-stack web development
- Connecting frontend and backend functionality
- REST API development
- Express routing
- CRUD operations
- Authentication
- Role-based authorization
- Session management
- Responsive web design
- DOM manipulation
- Fetch API requests
- Data persistence
- Form validation
- Error handling
- Git and GitHub version control
- Cloud deployment workflow

## Author

Jana Hani