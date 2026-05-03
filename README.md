# Advanced Task Management System

A web-based task management system developed using **HTML, CSS, JavaScript, PHP, and MySQL**.  
The system allows users to register, log in, manage personal tasks, set priorities, update task status, search/filter tasks, and securely log out.

---

## Project Overview

This project is designed as a frontend and backend integrated web application.  
The frontend communicates with the PHP backend using JavaScript `fetch()` API calls.  
The backend handles user authentication, task management operations, and database communication.

---

## Features

- User registration
- User login
- Token-based authentication
- Add new tasks
- View personal tasks
- Edit tasks
- Delete tasks
- Mark tasks as completed
- Undo completed tasks
- Set task priority: Low, Medium, High
- Set task due date
- Search tasks
- Filter tasks by status
- Filter tasks by priority
- Dashboard task statistics
- Secure logout

---

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- PHP
- MySQL

### Tools
- XAMPP
- phpMyAdmin
- Visual Studio Code
- Git
- GitHub

---

## Folder Structure

```text
task_app/
│
├── README.md
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
└── backend/
    ├── db.php
    ├── register.php
    ├── login.php
    ├── auth.php
    ├── add_task.php
    ├── get_task.php
    ├── update_task.php
    ├── update_status.php
    ├── delete_task.php
    ├── logout.php
    └── database.sql
```

---

## Database Setup

1. Start **Apache** and **MySQL** using XAMPP.
2. Open phpMyAdmin:

```text
http://localhost/phpmyadmin
```

3. Create or import the database using `backend/database.sql`.

### Database SQL

```sql
DROP DATABASE IF EXISTS task_app;

CREATE DATABASE task_app;

USE task_app;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    token VARCHAR(128) NULL
);

CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    task VARCHAR(255) NOT NULL,
    priority ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
    status ENUM('Pending', 'Completed') NOT NULL DEFAULT 'Pending',
    due_date DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_tasks_users
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);
```

---

## How to Run the Project

1. Copy the project folder into the XAMPP `htdocs` directory:

```text
C:\xampp\htdocs\task_app
```

2. Start **Apache** and **MySQL** in XAMPP.

3. Open the project in the browser:

```text
http://localhost/task_app/frontend/index.html
```

4. Register a new user.

5. Log in using the registered username and password.

6. Start managing tasks.

---

## API Endpoints

| File | Method | Description |
|---|---|---|
| `register.php` | POST | Register a new user |
| `login.php` | POST | Login user and return token |
| `auth.php` | Internal | Validate authentication token |
| `add_task.php` | POST | Add a new task |
| `get_task.php` | GET | Get logged-in user's tasks |
| `update_task.php` | POST | Edit task details |
| `update_status.php` | POST | Update task status |
| `delete_task.php` | POST | Delete a task |
| `logout.php` | POST | Logout user and clear token |

---

## Authentication Flow

1. User logs in using username and password.
2. Backend verifies the password.
3. Backend generates a token.
4. Frontend stores the token in browser `localStorage`.
5. Protected requests send the token using the `Authorization` header.
6. Backend validates the token before allowing task operations.
7. Logout clears the token from the database and browser storage.

---

## Git Repository

Repository Link:

https://github.com/dulanjaner/task-management-app

---

## Group Members

| Index Number | Name |
|--------------|------|
| 6867 | SN Gunasekara |
| 6868 | KG Bhagya |
| 6869 | GBDK Kumarasinghe |
| D/BIS/24/0013 | GPN Kaushalya |
| D/BIS/24/0015 | RMCG Rathnayake |

---

## How to Push to GitHub

Open the project folder in VS Code terminal and run:

```bash
git init
git add .
git commit -m "Initial commit - Advanced Task Management System"
git branch -M main
git remote add origin https://github.com/dulanjaner/task-management-app.git
git push -u origin main
```


---

## Notes

- This project must be run through XAMPP localhost.
- Do not open `index.html` directly by double-clicking.
- Always use:

```text
http://localhost/task_app/frontend/index.html
```

- Make sure the database name is:

```text
task_app
```

- Make sure `db.php` contains the correct database connection details.

---

## License

This project is created for academic purposes.
