# Authentication

## About the Project

Authentication is a modern full-stack web application that provides secure user authentication, account management, and task management functionality. 
It features a fast and responsive React frontend, a Node.js/Express API, and a PostgreSQL database for reliable and scalable data storage.

The application is designed with security, performance, and developer experience in mind, offering a clean architecture and a streamlined development workflow.

## Features

- Secure user registration and login.
- Email verification and password reset functionality.
- Two-factor authentication (2FA) for enhanced account security.
- User account management and profile settings.
- Create, update, and delete tasks.
- Protected routes and role-based access control.
- Responsive user interface built with React, Tailwind CSS, and shadcn/ui.
- RESTful API powered by Node.js and Express.

## Getting Started

### Prerequisites

Before getting started, ensure you have the following installed:

- [Node.js (>=18)](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [Docker](https://www.docker.com/)
- [Stripe CLI](https://docs.stripe.com/stripe-cli)


### Option 1 — Run Manually (Without Docker)

This runs PostgreSQL, backend, and frontend directly on your machine (without Docker):

1. **Clone the repository:**

```bash
git clone https://github.com/imseanconroy/authentication.git
cd authentication
```

2. **Install backend dependencies**:

```bash
cd backend
npm install
```

3. **Configure backend environment variables**: Copy the example env file and fill in your values:

```bash
cp .env.example .env
nano .env
```

4. **Create the database tables**:

```bash
npm run db:push
```

5. **Start backend express server**:

```bash
npm run dev
```

6. **Install frontend dependencies:**

```bash
cd frontend
npm install
```

7. **Configure frontend environment variables**: Copy the example env file and fill in your values:

```bash
cp .env.example .env
nano .env
```
8. **Start the frontend react application:**

```bash
npm run dev
```

1. **Start the Stripe CLI**: Forwards webhooks to your local environment:
```bash
stripe listen --forward-to localhost:3000/api/auth/stripe/webhook
```

## Contributing

Contributions are welcome. Please open an issue or fork the repository, create a new branch (`feature/your-feature-name`) and submit a pull request for any enhancements or bug fixes.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for information.

## Support

If you are having problems, please let me know by [raising a new issue](https://github.com/ImSeanConroy/authentication/issues/new/choose).
