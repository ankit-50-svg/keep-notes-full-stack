# 📝 Keep Notes

A Google Keep–style note-taking web app with a public website, a user dashboard and a separate admin panel.
Built with **Node.js, Express, MongoDB (Mongoose)** and **JWT authentication**.

live demo : https://keep-notes-full-stack.onrender.com/

admin live demo : https://keep-notes-full-stack.onrender.com/admin/admin-login.html
---

## ✨ Features

### User side
- Register / login with hashed passwords (bcrypt) and JWT sessions (valid for 7 days)
- Dashboard with a sidebar layout
- **Reminders**, **Archive**, **Deleted** (trash) and **Labels** pages
- Per-user **labels** – create, list and delete (each user can only access their own)
- Profile, Settings and Help & Feedback pages

### Public website
- Landing page, How it Works, About, Contact, Need Help
- Blog with 6 articles on note-taking and productivity
- Partner pages (Business, Creators, Education, Technology)
- Privacy Policy, Terms & Conditions, Agreement

### Admin panel
- Admin sign-up and login
- Dashboard with today's unique logins
- Manage users (list / delete) and a Deleted Users view
- Login activity log (login and logout time per user)
- Feedback and Settings pages

---

## 🛠 Tech Stack

| Layer      | Technology                                   |
|------------|----------------------------------------------|
| Frontend   | HTML, CSS, vanilla JavaScript                |
| Backend    | Node.js, Express 5                           |
| Database   | MongoDB with Mongoose                        |
| Auth       | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| Config     | `dotenv`                                     |
| Dev tools  | `nodemon`                                    |

---

## 📁 Project Structure

```
keep-notes/
├── server.js              # App entry point
├── index.html             # Home page
├── config/
│   └── db.js              # MongoDB connection
├── controllers/
│   ├── authcontroller.js  # Register / login / logout
│   ├── labelcontroller.js # Label CRUD
│   └── adminController.js # Admin create / login / users / activity
├── middleware/
│   └── authmiddleware.js  # JWT verification (Bearer token)
├── models/
│   ├── user.js
│   ├── Admin.js
│   ├── label.js
│   └── LoginActivity.js
├── routes/
│   ├── authroutes.js
│   ├── labelroutes.js
│   └── adminRoutes.js
├── public/                # Public pages (login, register, blog, policies…) + js/auth.js
├── user/                  # User dashboard pages
├── admin/                 # Admin panel pages
└── assets/
    ├── css/               # Stylesheets for each page
    └── image/
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) 20 or later (recommended)
- A MongoDB database – [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier) or a local MongoDB instance

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd keep-notes

# 2. Install dependencies
npm install

# 3. Create your environment file (see below)
cp .env.example .env     # or create .env manually

# 4. Start the server
npx nodemon server.js    # development (auto-restart)
# or
node server.js
```

Open **http://localhost:5000** in your browser.

### Environment variables

Create a `.env` file in the project root:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/keepnotes
JWT_SECRET=replace_with_a_long_random_string
PORT=5000
```

| Variable       | Description                                      | Required |
|----------------|--------------------------------------------------|----------|
| `MONGODB_URI`  | MongoDB connection string                        | Yes      |
| `JWT_SECRET`   | Secret used to sign and verify JWTs              | Yes      |
| `PORT`         | Port the server listens on (default `5000`)      | No       |

> ⚠️ **Never commit your `.env` file.** Add `.env` and `node_modules/` to `.gitignore`.

---

## 🌐 Pages

| URL                         | Description            |
|-----------------------------|------------------------|
| `/`                         | Home page              |
| `/login.html`               | User login             |
| `/register.html`            | Create account         |
| `/user/dashboard.html`      | User dashboard         |
| `/user/reminder.html`       | Reminders              |
| `/user/labels.html`         | Labels                 |
| `/user/archive.html`        | Archive                |
| `/user/deleted.html`        | Deleted notes          |
| `/user/profile.html`        | Profile                |
| `/user/setting.html`        | Settings               |
| `/user/help.html`           | Help & feedback        |
| `/admin/admin-login.html`   | Admin login            |
| `/admin/admin-signup.html`  | Create admin           |
| `/admin/dashboard.html`     | Admin dashboard        |

---

## 🔌 API Reference

Protected routes need the header `Authorization: Bearer <token>`. The token is returned by the login endpoint.

### Auth – `/api/auth`

| Method | Endpoint    | Auth | Body                          | Description                      |
|--------|-------------|------|-------------------------------|----------------------------------|
| POST   | `/register` | No   | `name`, `email`, `password`   | Create a new user                |
| POST   | `/login`    | No   | `email`, `password`           | Login, returns JWT + user info   |
| POST   | `/logout`   | Yes  | –                             | Records logout time              |

### Labels – `/api/labels`

| Method | Endpoint | Auth | Body   | Description                     |
|--------|----------|------|--------|---------------------------------|
| POST   | `/`      | Yes  | `name` | Create a label                  |
| GET    | `/`      | Yes  | –      | Get the logged-in user's labels |
| DELETE | `/:id`   | Yes  | –      | Delete one of your labels       |

### Admin – `/admin`

| Method | Endpoint            | Description                    |
|--------|---------------------|--------------------------------|
| POST   | `/create`           | Create an admin account        |
| POST   | `/login`            | Admin login                    |
| GET    | `/users`            | List all users                 |
| DELETE | `/users/:id`        | Delete a user                  |
| GET    | `/login-activities` | Login / logout activity log    |
| GET    | `/today-logins`     | Today's unique logins          |

---

## 🗄 Data Models

| Model           | Fields                                                                 |
|-----------------|------------------------------------------------------------------------|
| `User`          | `name`, `email` (unique), `password` (hashed), timestamps              |
| `Admin`         | `name`, `email` (unique), `password` (hashed), `role`, `status`, timestamps |
| `Label`         | `name`, `userId` → User, timestamps                                    |
| `LoginActivity` | `userId` → User, `name`, `email`, `loginTime`, `logoutTime`            |

---

## 🗺 Roadmap

- [ ] Notes API (create, edit, pin, archive, trash, restore) connected to the dashboard
- [ ] Reminders backend
- [ ] Protect admin endpoints with admin authentication / role checks
- [ ] Add `start` and `dev` scripts to `package.json`
- [ ] Feedback and settings backend for the admin panel

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push the branch and open a Pull Request

---

## 📄 License

This project is licensed under the **ISC License**.

---

## 👤 Author

**Your Name** – [GitHub](https://github.com/your-username)
