# TicketWise – AI-Powered Support Ticket Management System

**Developed by:** Thirupathi Reddy Chilakala

TicketWise is a full-stack MERN application designed to simplify customer support operations using AI-assisted ticket management.

Customers can submit and track support tickets, agents can manage assigned tickets and communicate with customers, and administrators can manage users, assign tickets, and monitor support performance.

The application includes AI-assisted ticket categorization, priority detection, sentiment analysis, suggested replies, conversation summaries, and duplicate-ticket detection.

AI outputs are suggestions that can be reviewed, edited, or overridden by support agents.

---

## 1. Key Features

### Customer
- Register and securely log in.
- Create new support tickets.
- Receive AI-assisted ticket categorization and priority suggestions.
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
- Automatic fallback to demo mode when an external AI request fails or produces invalid output.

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
| Frontend | React 19, Vite, Tailwind CSS |
| Routing | React Router |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Validation | Express Validator |
| AI Integration | Google Gemini through OpenAI-compatible API; Anthropic API also supported |
| Charts | Recharts |
| Icons | Lucide React |
| Testing | Node.js Test Runner, Supertest |
| Development Tools | Visual Studio Code, Code0 |

---

## 4. Project Architecture

The application follows a modular frontend and backend structure.

```text
TicketWise/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── env.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── ticketController.js
│   │   │   ├── messageController.js
│   │   │   ├── aiController.js
│   │   │   ├── dashboardController.js
│   │   │   └── adminController.js
│   │   │
│   │   ├── middleware/
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Ticket.js
│   │   │   ├── Message.js
│   │   │   └── Counter.js
│   │   │
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── aiService.js
│   │   │   └── similarity.js
│   │   │
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── scripts/
│   │   └── seed.js
│   │
│   ├── tests/
│   │   ├── api.test.js
│   │   ├── llm.test.js
│   │   ├── unit.test.js
│   │   └── setup.js
│   │
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.jsx
│   │
│   └── .env.example
│
├── docs/
│   └── screenshots/
│
├── .gitignore
├── package.json
└── README.md
```

### Application Workflow

1. A customer registers and logs in.
2. The customer creates a support ticket.
3. The backend processes the ticket and performs AI-assisted classification.
4. The ticket receives suggested category, priority, and sentiment values.
5. An administrator assigns the ticket to an agent.
6. The agent reviews the ticket and responds to the customer.
7. The customer can view the response and continue the conversation.
8. The agent can update the ticket status and override AI suggestions when necessary.

### Role-Based Access Control

Access permissions are enforced on the backend using JWT authentication and role-based middleware.

- **Customer:** Can access their own tickets.
- **Agent:** Can access tickets assigned to them.
- **Admin:** Can access and manage all tickets.

Unauthorized ticket access is restricted through backend authorization checks.

---

## 5. Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js 20.19+ (or a compatible newer release).
- npm.
- MongoDB Atlas account or local MongoDB installation.
- Git.
- Visual Studio Code.

### Step 1: Clone the Repository

```bash
git clone https://github.com/chilakalathirupathireddy/TicketWise-MERN.git
cd TicketWise-MERN
```

### Step 2: Install Dependencies

```bash
npm run install:all
```

This installs the dependencies for both the frontend and backend.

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

AI_PROVIDER=openai
AI_API_KEY=your_google_ai_studio_api_key
AI_MODEL=gemini-3.5-flash-lite
AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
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
| AI_BASE_URL | AI provider API base URL |

For MongoDB Atlas, replace the database connection string with your own Atlas connection string.

For Google Gemini, create an API key through Google AI Studio and configure it in `AI_API_KEY`.

TicketWise also supports the Anthropic Messages API. The provider, model, and API key can be configured through the environment variables.

**Security:** Never upload `.env` files, API keys, database passwords, or JWT secrets to GitHub.

### Step 4: Configure Frontend

The frontend uses the Vite development proxy to communicate with the backend.

The optional `frontend/.env.example` contains the `VITE_API_URL` setting for deployments where the API uses another origin.

### Step 5: Seed Demo Data

```bash
npm run seed
```

This creates six demo accounts and 28 sample support tickets.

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

If port 5173 is already occupied, Vite may automatically select another available port. Use the URL printed in the terminal.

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

The seed script marks generated users and tickets with `isDemo=true`. Running the seed script again can replace existing demo records.

---

## 7. AI Integration

TicketWise supports two AI integration options:

1. Google Gemini through its OpenAI-compatible API.
2. Anthropic Messages API.

The AI integration logic is maintained in:

```text
backend/src/services/aiService.js
```

### AI Classification

When a customer creates a ticket, the backend processes the ticket and generates suggestions for:

- Category.
- Priority.
- Sentiment.
- Classification explanation.

### AI Reply Suggestions

Agents can generate suggested responses based on ticket details and customer conversations.

Generated responses are placed in the reply editor so that agents can review and modify them before sending.

### AI Conversation Summary

The AI service can summarize customer conversations to help agents understand the issue quickly.

### Demo Mode and Fallback

When no AI API key is configured, the application uses built-in keyword-based rules.

The application also falls back to demo mode if an external AI request fails or produces empty or invalid output.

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

Successful API responses use a consistent JSON response structure, while errors return a failure response with an appropriate message.

Authentication uses a JWT bearer token:

```http
Authorization: Bearer <JWT_TOKEN>
```

---

## 9. Testing and Validation

TicketWise includes automated backend tests using the Node.js built-in Test Runner and Supertest.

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
- Duplicate-ticket detection.
- Dashboard statistics.
- Search, filtering, sorting, and pagination.
- Admin user management.
- Error handling and invalid requests.
- AI provider response parsing and fallback behavior.
- Empty AI response handling.

### Verified Test Results

The latest verified backend test run completed successfully:

```text
Tests:       26
Passed:      26
Failed:      0
Cancelled:   0
Skipped:     0
```

The automated tests were executed using a dedicated MongoDB test database. Keep the test database separate from the demo or production database because the test setup clears its database during test execution.

### Frontend Build Verification

Run:

```bash
npm run build
```

The Vite production build completed successfully during project validation.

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
- AI classification using the configured Gemini integration.

---

## 10. Known Limitations

- AI classification in demo mode is keyword-based and may produce inaccurate results.
- Live AI provider output quality depends on the configured model and API availability.
- JWT tokens are stored in localStorage.
- Email verification and password reset functionality are not included.
- Agents can only access tickets assigned to them.
- There are no SLA timers or email notifications.
- Duplicate detection uses lexical similarity rather than semantic AI embeddings.
- New messages may require refreshing the page to appear.
- Production deployment and CI/CD configuration are not included.

---

## 11. AI-Assisted Development – Code0

Code0 was used as part of the AI-assisted development workflow for the TicketWise assessment.

The following activities describe actual areas where Code0 assisted with project review, implementation, debugging, and validation.

### Activity 1: MERN Project Architecture Review

**Development Task:**

Used Code0 to review the TicketWise MERN application architecture, including frontend structure, backend organization, database models, API communication, and authentication flow.

**Verification:**

Reviewed the generated architecture analysis and compared its findings against the project source code.

### Activity 2: AI Service Response Handling

**Development Task:**

Used Code0 to investigate an issue where an external AI provider could return empty or whitespace-only content.

**Changes:**

- Added validation for empty AI responses.
- Improved response handling for OpenAI-compatible and Anthropic providers.
- Ensured invalid or empty AI responses trigger the existing demo-mode fallback.

**Verification:**

Reviewed the changes and tested empty-response scenarios.

### Activity 3: AI Controller Validation

**Development Task:**

Used Code0 to review and improve AI reply and conversation-summary handling in the backend controller.

**Changes:**

- Added checks to reject empty AI-generated replies.
- Added checks to reject empty AI-generated summaries.
- Prevented empty AI results from being saved as successful responses.

**Verification:**

Checked the controller changes and tested the relevant API workflows.

### Activity 4: Automated Regression Testing

**Development Task:**

Used Code0 to help add regression tests for AI provider response handling and fallback behavior.

**Changes:**

- Added tests for empty Anthropic responses.
- Added tests for whitespace-only OpenAI-compatible responses.
- Added API-level tests for fallback behavior and persistence.

**Verification:**

Executed the backend test suite and verified the latest result of 26 passing tests and zero failures.

### Activity 5: Debugging and Final Validation

**Development Task:**

Used Code0 to review the AI service implementation, controller changes, test assertions, and error handling.

**Verification:**

Reviewed the generated code changes and validated the application through automated tests and a production frontend build.

**Note:** Code0 assisted with development and review. The generated changes were inspected and tested as part of the development process.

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