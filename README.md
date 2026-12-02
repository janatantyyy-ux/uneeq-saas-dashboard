# Orbit SaaS Dashboard

Orbit is a full-stack SaaS dashboard built as part of my web development practice. The project combines a responsive frontend with a Node.js and Express backend and allows project information to be loaded and created through an API.

## Features

- Responsive SaaS dashboard interface
- Project overview and statistics
- Recent projects section
- Recent activity section
- Create new projects
- Search projects
- Navigation between dashboard sections
- REST API for retrieving and creating projects
- Persistent project storage using JSON
- Responsive design for different screen sizes

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- JSON
- Git
- GitHub

## Project Structure

uneeq-saas-dashboard/
- public/
  - index.html
  - style.css
  - script.js
- projects.json
- server.js
- package.json
- package-lock.json
- .gitignore
- README.md

## API Endpoints

### Get all projects

GET /api/projects

Returns the projects stored in the application.

### Create a project

POST /api/projects

Creates a new project and saves it to the project's JSON data file.

## How to Run the Project

1. Clone the repository.
2. Open the project folder in VS Code.
3. Install the dependencies:

`npm install`

4. Start the server:

`node server.js`

5. Open the following address in a browser:

`http://localhost:3000`

## What I Practiced

While building this project, I practiced connecting frontend and backend development together. I worked with DOM manipulation, API requests, Express routes, persistent JSON data, responsive CSS, and Git version control.

## Future Improvements

- Edit and delete projects
- Team management
- Task management
- User authentication
- Database integration
- Improved notifications and activity tracking

## Author

Jana Hani
