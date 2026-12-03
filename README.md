# Orbit SaaS Dashboard

Orbit is a full-stack SaaS workspace dashboard built to demonstrate modern web development concepts including user registration, authentication, role-based access control, CRUD operations, API integration, filtering, pagination, validation, database integration, activity tracking, and responsive design.

Users can create their own accounts, sign in securely, and access the workspace according to their assigned role. New accounts automatically receive the Member role, while Administrator accounts have additional workspace management permissions.

## Features

### Authentication and User Registration

- Create a personal Orbit account
- Sign in and log out
- Session-based authentication
- Password hashing with bcryptjs
- PostgreSQL user storage
- Duplicate-email protection
- Administrator and Member roles
- New registrations automatically receive the Member role
- Protected dashboard and API routes
- Role-based permissions
- Authentication rate limiting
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
- Project data storage

## Team Management

- View team members
- Invite new members
- Edit member information
- Remove members
- Automatic initials generation
- Dynamic active-member counter
- Team data storage

## Workspace Settings

- Change workspace name
- Change display name
- Email notification preferences
- Project update preferences
- Weekly summary preference
- Read-only settings for Member accounts

## Activity Tracking

Orbit records important workspace actions including:

- Account creation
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
- Email validation
- Password-length validation
- Password confirmation
- Duplicate-account protection
- Project status validation
- Invalid-login handling
- Permission errors
- API error handling
- Empty states
- Delete confirmations
- Toast notifications
- Authentication attempt rate limiting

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
- node-postgres (`pg`)

### Database and Data

- PostgreSQL for registered user accounts and authentication data
- JSON storage for workspace projects, team data, settings, and activity

### Development and Deployment

- Git
- GitHub
- VS Code
- Railway
- Railway PostgreSQL

## Project Structure

uneeq-saas-dashboard/

public/
- index.html
- login.html
- login.js
- signup.html
- signup.js
- script.js
- style.css

Workspace data:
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

Runtime session files and sensitive configuration are excluded from Git.

## API Endpoints

### Authentication

**POST /api/auth/register**

Creates a new user account. New users automatically receive the Member role. Passwords are hashed before being stored in PostgreSQL.

**POST /api/auth/login**

Authenticates an existing user and starts a session.

**POST /api/auth/logout**

Ends the authenticated user session.

**GET /api/auth/me**

Returns the currently authenticated user.

**GET /api/user**

Returns the current user and their application permissions.

### Projects

**GET /api/projects**

Returns all projects.

**POST /api/projects**

Creates a project. Administrator access is required.

**PUT /api/projects/:id**

Updates a project.

**DELETE /api/projects/:id**

Deletes a project. Administrator access is required.

### Team

**GET /api/team**

Returns all team members.

**POST /api/team**

Creates a team member. Administrator access is required.

**PUT /api/team/:id**

Updates a team member. Administrator access is required.

**DELETE /api/team/:id**

Removes a team member. Administrator access is required.

### Settings

**GET /api/settings**

Returns workspace settings.

**PUT /api/settings**

Updates workspace settings. Administrator access is required.

### Activity

**GET /api/activity**

Returns recent workspace activity.

### Health Check

**GET /api/health**

Returns the application and database health status.

## Create Your Own Account

Visitors can create their own Orbit account from the **Create account** link on the login page.

Registration requires:

- Full name
- Valid email address
- Password of at least 8 characters
- Password confirmation

New accounts automatically join the workspace with the **Member** role.

After registration, the user is signed in automatically and can later log out and sign back in using the same credentials.

## Demo Accounts

The application also includes demonstration accounts for testing role-based functionality.

### Administrator

Email:

`admin@orbit.com`

Password:

`Admin123!`

### Member

Email:

`member@orbit.com`

Password:

`Member123!`

The demo accounts are not required for normal visitors. Visitors can create their own Member accounts.

## How to Run the Project

1. Clone the repository.

2. Open the project folder in VS Code.

3. Install dependencies:

`npm install`

4. Configure the required environment variables:

`DATABASE_URL`

`SESSION_SECRET`

5. Start the server:

`node server.js`

6. Open:

`http://localhost:3000`

7. Either create a new account or sign in with an existing account.

## Security

The application demonstrates several backend security concepts including:

- Password hashing
- HTTP-only session cookies
- Session-based authentication
- Protected routes
- Role-based authorization
- Authentication rate limiting
- Security headers
- Duplicate-email protection
- Server-side validation
- Environment variables for database and session configuration

Registered-user passwords are stored as hashes rather than plaintext passwords.

New users cannot register themselves as administrators. Public registration automatically assigns the Member role.

Sensitive database and session configuration is provided through environment variables rather than being stored in the repository.

## PostgreSQL Integration

Orbit uses PostgreSQL for persistent registered-user accounts.

When the server starts, it creates the required users table if it does not already exist.

The database stores:

- User ID
- Name
- Email
- Password hash
- Role
- Account creation time

The application connects to PostgreSQL using the `DATABASE_URL` environment variable.

## Responsive Design

Orbit is designed to adapt across:

- Desktop
- Laptop
- Tablet
- Mobile

The sidebar, dashboard statistics, projects, team cards, settings, authentication pages, and controls adapt to smaller screen sizes.

## Live Demo

Orbit is deployed on Railway.

Live application:

https://uneeq-saas-dashboard-production.up.railway.app

Visitors can create their own Member account directly from the live application.

The deployed application supports authentication, registration, role-based access, project and team management, workspace settings, activity tracking, search, filtering, and pagination.

## Screenshots

Final screenshots can include:

1. Orbit login page
2. Create Account page
3. Administrator dashboard
4. Project management and filters
5. Team management
6. Workspace settings
7. Member account with restricted permissions

## Current Data Architecture

Registered-user accounts are stored in PostgreSQL.

The current workspace demonstration data for projects, team members, settings, and activity uses JSON files.

A future production version could migrate the remaining workspace data to PostgreSQL so all application data uses durable database storage.

## Future Improvements

Potential future improvements include:

- Migrate projects, team data, settings, and activity from JSON to PostgreSQL
- Password reset functionality
- Email verification
- Email invitations
- User profile management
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
- User registration
- Authentication
- Role-based authorization
- Password hashing
- Session management
- PostgreSQL integration
- SQL queries
- Responsive web design
- DOM manipulation
- Fetch API requests
- Data persistence
- Form validation
- Error handling
- Git and GitHub version control
- Environment variables
- Cloud deployment with Railway

## Author

Jana Hani