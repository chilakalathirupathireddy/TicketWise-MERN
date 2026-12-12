# TicketWise â€“ AI-Powered Support Ticket Management System

**Developed by:** Thirupathi Reddy Chilakala

TicketWise is a full-stack MERN application designed to simplify customer support operations using AI-assisted ticket management. Customers can submit and track support tickets, agents can manage assigned tickets and communicate with customers, and administrators can manage users, assign tickets, and monitor support performance.

The application includes AI-assisted ticket categorization, priority detection, sentiment analysis, suggested replies, conversation summaries, and duplicate-ticket detection.

AI outputs are suggestions and can be reviewed or overridden by support agents.

---

## 1. Key Features

### Customer
- Register and securely log in.
- Create new support tickets.
- Automatically receive AI-based ticket categorization and priority suggestions.
- Track ticket status and priority.
- View ticket conversations and reply to agents.
- Close their own tickets.
- Receive duplicate-ticket warnings.

### Agent
- View tickets assigned to them.
- Search, filter, sort, and paginate tickets.
- View AI-generated ticket analysis.
- Generate suggested replies and conversation summaries.
- Edit AI-generated replies before sending.
- Respond to customer messages.
- Update ticket status.
- Override AI-generated category, priority, and sentiment.

### Administrator
- View all support tickets.
- Assign and unassign tickets to agents.
- Manage users and roles.
- Create, update, deactivate, and manage users.
- Monitor team performance.
- View dashboard statistics and charts.
- Access administrative ticket management features.

### AI-Powered Features
- Automatic ticket categorization.
- Priority classification.
- Customer sentiment analysis.
- AI-generated reply suggestions.
- Conversation summarization.
- Duplicate-ticket detection.
- AI fallback mode when an external AI provider is unavailable.

---

## 2. Screenshots

The following screenshots demonstrate the application's interface and functionality.

### Admin Dashboard

![Admin Dashboard](docs/screenshots/04-admin-dashboard.png)

### Ticket Creation and Duplicate Detection

![Create Ticket](docs/screenshots/02-create-ticket-duplicate-warning.png)

### Admin Ticket Management

![Admin Tickets](docs/screenshots/05-admin-tickets.png)

### Agent Ticket Management and AI Assistant

![Agent AI Assistant](docs/screenshots/08-agent-ticket-ai.png)

### AI Insights

![AI Insights](docs/screenshots/07-ai-insights.png)

### Team Management

![Team Management](docs/screenshots/06-team.png)

### Responsive Mobile Dashboard

![Mobile Dashboard](docs/screenshots/09-mobile-dashboard.png)

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Routing | React Router |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Validation | Express Validator |
| AI Integration | Anthropic API / OpenAI-compatible API |
| Charts | Recharts |
| Icons | Lucide React |
| Testing | Node.js Test Runner, Supertest |
| Development Tools | VS Code, Code0 |

---

## 4. Project Architecture

```text
TicketWise/
â”‚
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ config/
â”‚   â”‚   â”‚   â”œâ”€â”€ db.js
â”‚   â”‚   â”‚   â””â”€â”€ env.js
â”‚   â”‚   â”‚
â”‚   â”‚   â”œâ”€â”€ controllers/
â”‚   â”‚   â”‚   â”œâ”€â”€ authController.js
â”‚   â”‚   â”‚   â”œâ”€â”€ ticketController.js
â”‚   â”‚   â”‚   â”œâ”€â”€ messageController.js
â”‚   â”‚   â”‚   â”œâ”€â”€ aiController.js
â”‚   â”‚   â”‚   â”œâ”€â”€ dashboardController.js
â”‚   â”‚   â”‚   â””â”€â”€ adminController.js
â”‚   â”‚   â”‚
â”‚   â”‚   â”œâ”€â”€ middleware/
â”‚   â”‚   â”œâ”€â”€ models/
â”‚   â”‚   â”‚   â”œâ”€â”€ User.js
â”‚   â”‚   â”‚   â”œâ”€â”€ Ticket.js
â”‚   â”‚   â”‚   â”œâ”€â”€ Message.js
â”‚   â”‚   â”‚   â””â”€â”€ Counter.js
â”‚   â”‚   â”‚
â”‚   â”‚   â”œâ”€â”€ routes/
â”‚   â”‚   â”œâ”€â”€ services/
â”‚   â”‚   â”‚   â”œâ”€â”€ aiService.js
â”‚   â”‚   â”‚   â””â”€â”€ similarity.js
â”‚   â”‚   â”‚
â”‚   â”‚   â”œâ”€â”€ utils/
â”‚   â”‚   â”œâ”€â”€ app.js
â”‚   â”‚   â””â”€â”€ server.js
â”‚   â”‚
â”‚   â”œâ”€â”€ scripts/
â”‚   â”‚   â””â”€â”€ seed.js
â”‚   â”‚
â”‚   â”œâ”€â”€ tests/
â”‚   â”‚   â”œâ”€â”€ api.test.js
â”‚   â”‚   â”œâ”€â”€ llm.test.js
â”‚   â”‚   â””â”€â”€ setup.js
â”‚   â”‚
â”‚   â””â”€â”€ .env.example
â”‚
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ assets/
â”‚   â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”œâ”€â”€ context/
â”‚   â”‚   â”œâ”€â”€ hooks/
â”‚   â”‚   â”œâ”€â”€ pages/
â”‚   â”‚   â”œâ”€â”€ services/
â”‚   â”‚   â””â”€â”€ App.jsx
â”‚   â”‚
â”‚   â””â”€â”€ .env.example
â”‚
â”œâ”€â”€ docs/
â”‚   â””â”€â”€ screenshots/
â”‚
â”œâ”€â”€ .gitignore
â”œâ”€â”€ package.json
â””â”€â”€ README.md
```

### Application Workflow

1. A customer registers and logs in.
2. The customer creates a support ticket.
3. The backend processes the ticket and performs AI-assisted classification.
4. The ticket receives a category, priority, and sentiment.
5. An administrator assigns the ticket to an agent.
6. The agent reviews the ticket and responds to the customer.
7. The customer can view the response and continue the conversation.
8. The agent can update the ticket status and override AI suggestions when necessary.

### Role-Based Access Control

Access permissions are enforced on the backend using JWT authentication and role-based middleware.

- **Customer:** Can access their own tickets.
- **Agent:** Can access tickets assigned to them.
- **Admin:** Can access and manage all tickets.

Unauthorized ticket access is restricted by backend authorization checks.

---

## 5. Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js 18 or later.
- npm.
- MongoDB Atlas account or local MongoDB installation.
- Git.
- Visual Studio Code.

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ticketwise
```

### Step 2: Install Dependencies

```bash
npm run install:all
```

This installs the dependencies for both frontend and backend.

### Step 3: Configure Backend Environment Variables

Create a `.env` file inside the backend directory by copying the example file.

Windows PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
```

Configure the following variables in `backend/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d

AI_PROVIDER=anthropic
AI_API_KEY=
AI_MODEL=claude-sonnet-5-5
AI_BASE_URL=https://api.openai.com/v1
```

**Environment variable descriptions**

| Variable | Description |
|---|---|
| PORT | Backend server port |
| NODE_ENV | Application environment |
| CLIENT_URL | Frontend URL allowed by CORS |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | Secret used for JWT authentication |
| JWT_EXPIRES_IN | JWT expiration duration |
| AI_PROVIDER | AI provider selection |
| AI_API_KEY | External AI provider API key |
| AI_MODEL | AI model name |
| AI_BASE_URL | OpenAI-compatible API base URL |

For MongoDB Atlas, replace the connection string with your own Atlas connection string.

For security, never upload `.env` files or API keys to GitHub.

### Step 4: Configure Frontend

The frontend uses the Vite development proxy to communicate with the backend.

The optional `frontend/.env.example` contains the `VITE_API_URL` setting for deployments where the API uses another origin.

### Step 5: Seed Demo Data

```bash
npm run seed
```

This creates demo accounts and sample support tickets.

The seed script creates six demo users and 28 sample tickets.

### Step 6: Start the Backend

Open the first terminal:

```bash
npm run dev:backend
```

Backend URL:

```text
http://localhost:5000
```

### Step 7: Start the Frontend

Open a second terminal:

```bash
npm run dev:frontend
```

Frontend URL:

```text
http://localhost:5173
```

If port 5173 is already occupied, Vite may automatically select another available port.

---

## 6. Demo Login Credentials

Run the seed command before using these accounts.

| Role | Email | Password |
|---|---|---|
| Admin | admin@ticketwise.demo | Admin@123 |
| Agent 1 | agent1@ticketwise.demo | Agent@123 |
| Agent 2 | agent2@ticketwise.demo | Agent@123 |
| Customer 1 | customer1@ticketwise.demo | Customer@123 |
| Customer 2 | customer2@ticketwise.demo | Customer@123 |
| Customer 3 | customer3@ticketwise.demo | Customer@123 |

**Note:** These credentials are intended only for demonstration purposes. Do not use them in a real production deployment.

The seed script marks generated users and tickets with `isDemo=true`. It can replace existing demo records when executed again.

---

## 7. AI Integration

TicketWise supports two AI integration options:

1. Anthropic Messages API.
2. OpenAI-compatible API providers.

All AI integration logic is maintained in:

```text
backend/src/services/aiService.js
```

### AI Classification

When a customer creates a ticket, the backend processes the ticket and generates suggestions for:

- Category
- Priority
- Sentiment
- Classification explanation

### AI Reply Suggestions

Agents can generate suggested responses based on ticket details and customer conversations.

Generated responses are placed in the reply editor so that agents can review and modify them before sending.

### AI Conversation Summary

The AI service can summarize customer conversations to help agents understand the issue quickly.

### Demo Mode

When no AI API key is configured, the application uses built-in keyword-based rules.

The application also falls back to demo mode if an external AI request fails or produces invalid output.

Demo mode is not a live language model. Its classifications are heuristic suggestions and may not always be accurate.

### Human Review

AI-generated suggestions are not automatically treated as final decisions. Agents can review and override the suggested ticket classification.

---

## 8. API Endpoints

The backend exposes REST APIs under `/api`.

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |
| PUT | `/api/auth/me` | Authenticated |
| PUT | `/api/auth/password` | Authenticated |

### Ticket Management

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/tickets` | Customer |
| GET | `/api/tickets` | Authenticated |
| GET | `/api/tickets/:id` | Authorized user |
| PUT | `/api/tickets/:id` | Staff / permitted customer |
| DELETE | `/api/tickets/:id` | Admin |
| POST | `/api/tickets/duplicates` | Authenticated |
| GET | `/api/tickets/:id/duplicates` | Staff |

### Messaging

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/tickets/:id/messages` | Ticket participants |
| POST | `/api/tickets/:id/messages` | Ticket participants |

### AI Services

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/ai/analyze` | Agent / Admin |
| POST | `/api/ai/reply` | Agent / Admin |
| POST | `/api/ai/summarize` | Agent / Admin |
| GET | `/api/ai/status` | Agent / Admin |

### Dashboard and Administration

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/dashboard/stats` | Authenticated |
| GET | `/api/admin/users` | Admin |
| POST | `/api/admin/users` | Admin |
| PUT | `/api/admin/users/:id` | Admin |
| PUT | `/api/admin/assign-agent` | Admin |

### API Response Format

Successful API responses follow a consistent JSON response structure.

Authentication uses:

```http
Authorization: Bearer <JWT_TOKEN>
```

---

## 9. Testing and Validation

TicketWise includes automated backend tests using Node.js Test Runner and Supertest.

### Run Automated Tests

```bash
npm test
```

The automated tests cover:

- User registration and duplicate account validation.
- Login and authentication.
- JWT-protected routes.
- Role-based access control.
- Ticket creation and validation.
- Admin ticket assignment.
- Customer and agent messaging.
- Ticket status transitions.
- AI classification and AI endpoints.
- Duplicate ticket detection.
- Dashboard statistics.
- Search, filtering, sorting, and pagination.
- Admin user management.
- Error handling and invalid requests.
- AI provider response parsing and fallback behavior.

### Verified Test Results

```text
Tests:       23
Passed:      23
Failed:      0
Cancelled:   0
Skipped:     0
```

The automated tests were successfully executed using a dedicated MongoDB test database.

### Frontend Build Verification

```bash
npm run build
```

The Vite production build completed successfully.

### Manual Application Validation

The following workflows were manually checked in the browser:

- Admin login and dashboard.
- Agent login and dashboard.
- Customer login and dashboard.
- Ticket creation.
- Automatic ticket classification.
- Ticket assignment.
- Customer-agent conversations.
- Ticket management.

---

## 10. Known Limitations

- AI classification in demo mode is keyword-based and may produce inaccurate results.
- Live AI provider output quality requires testing with a valid API key.
- JWT tokens are stored in localStorage.
- Email verification and password reset functionality are not included.
- Agents can only access tickets assigned to them.
- There are no SLA timers or email notifications.
- Duplicate detection uses lexical similarity rather than semantic AI embeddings.
- New messages may require refreshing the page to appear.
- Production deployment and CI/CD configuration are not included.

---

## 11. AI-Assisted Development â€“ Code0

Code0 is part of the required AI-assisted development workflow for this assessment.

The following five development activities describe the areas in which Code0 should be used and verified during the project development process.

### Activity 1: MERN Project Architecture and Setup

**Development Task:** Use Code0 to review the TicketWise requirements and help organize the MERN application architecture, including frontend, backend, database configuration, and API communication.

**Verification Evidence:** Record the Code0 interaction, review the generated project structure, and verify that the frontend and backend start successfully.

### Activity 2: Authentication and Role-Based Access

**Development Task:** Use Code0 to review and assist with registration, login, JWT authentication, password hashing, and authorization for Admin, Agent, and Customer roles.

**Verification Evidence:** Capture the Code0 interaction and test authentication and role permissions using all three demo roles.

### Activity 3: Ticket Management and Workflow

**Development Task:** Use Code0 to review and assist with ticket creation, assignment, status management, filtering, and customer-agent messaging.

**Verification Evidence:** Capture the Code0 interaction and verify ticket creation, assignment, status updates, and conversations.

### Activity 4: AI-Powered Ticket Intelligence

**Development Task:** Use Code0 to review and assist with AI classification, priority detection, sentiment analysis, reply suggestions, conversation summaries, and duplicate-ticket detection.

**Verification Evidence:** Capture the Code0 interaction and test the AI functionality, including demo-mode fallback behavior.

### Activity 5: Testing, Debugging, and Validation

**Development Task:** Use Code0 to review application errors, backend APIs, validation, frontend integration, and automated testing.

**Verification Evidence:** Capture the Code0 interaction and verify the automated test results, production build, and application workflows.

**Important:** Add the actual Code0 prompts, changes, screenshots, and verification results before submitting. These descriptions are activity plans, not claims that Code0 independently completed every task.

---

## 12. Future Enhancements

- Real-time messaging using WebSockets.
- Email notifications for ticket updates.
- SLA tracking and escalation.
- Advanced AI-based ticket routing.
- Semantic duplicate-ticket detection.
- Password reset and email verification.
- Production deployment.
- CI/CD integration.
- Improved frontend code splitting and performance.

---

## 13. Project Objective

TicketWise demonstrates how a MERN-stack application can combine role-based access control, REST APIs, MongoDB, and AI-assisted workflows to solve a practical customer support management problem.

The project focuses on improving ticket organization, supporting faster customer service, and helping support teams make better decisions through AI-generated suggestions while keeping humans in control.

---

## 14. License

This project was developed as a portfolio and technical assessment project.
