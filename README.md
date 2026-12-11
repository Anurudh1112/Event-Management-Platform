# Event Management & Registration Platform

A full-stack event management platform that allows organizations to create and publish events, customize public event pages, configure dynamic registration forms, manage ticket capacity, and track participant registrations.

## Features

### Organization Authentication
- Organization registration and login.
- Secure password hashing.
- JWT-based authentication.
- Organization-specific data access and isolation.

### Event Management
- Create, edit, and delete events.
- Add event details, date, time, venue, and banner image.
- Publish and unpublish events.
- Generate public event URLs.

### Landing Page Customization
- Customize event headlines, descriptions, and highlights.
- Add, edit, remove, and reorder page sections.
- Customize page colors.
- Preview changes before saving.

### Dynamic Registration Forms
- Configure custom registration fields.
- Supported field types include text, email, phone, number, textarea, select, checkbox, and date.
- Configure required fields and select options.
- Create free ticket categories.
- Set overall and category-specific capacity.
- Configure registration start and end dates.

### Public Event Registration
- Publicly accessible event pages.
- Dynamic registration forms.
- Required-field validation.
- Registration ID generation.
- Registration confirmation emails.
- Registration-window and capacity validation.

### Participant Management
- View registrations for organization events.
- Search by participant name, email, phone, or registration ID.
- Filter by event and registration status.
- Export participant records as CSV.

### Dashboard
- View event and registration statistics.
- View event performance charts.
- View recent registrations.

### Responsive Interface
- Responsive desktop, tablet, and mobile layouts.
- Collapsible desktop sidebar.
- Mobile navigation overlay.
- Loading, error, and empty states.

## Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- React Hook Form
- Zod
- Recharts
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Multer
- Cloudinary
- Nodemailer

## Project Structure

```text
Event-Management-Platform/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB database
- Cloudinary account for image uploads
- Email account configured for SMTP confirmation emails

### 1. Clone the Repository

```bash
git clone https://github.com/Anurudh1112/Event-Management-Platform.git
cd Event-Management-Platform
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend folder using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email
EMAIL_PASS=your_app_password
EMAIL_FROM=Event Platform <your_email>
```

Start the backend:

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite will display the local frontend URL in the terminal, usually:

`http://localhost:5173`

## Database Structure

The application uses MongoDB with Mongoose.

| Collection | Purpose |
|---|---|
| Organizations | Stores organization account information. |
| Events | Stores event details, landing page configuration, registration fields, ticket categories, and publishing information. |
| Registrations | Stores participant details, registration IDs, ticket categories, responses, and registration status. |

### Relationships

- One organization can create multiple events.
- Each event belongs to one organization.
- Each registration belongs to an event and an organization.
- Organization-specific queries ensure that organizations can access only their own events and registrations.

## Testing

The following workflows have been manually tested:

- Organization registration and login.
- Session persistence after page refresh.
- Event creation, editing, publishing, and deletion.
- Landing page customization.
- Dynamic registration form configuration.
- Public event registration and confirmation email.
- Required-field validation.
- Participant search and filtering.
- CSV export.
- Dashboard statistics and charts.
- Organization data isolation.
- Overall and ticket-category capacity validation.
- Registration end-date validation.
- Unpublishing events.
- Responsive desktop, tablet, and mobile layouts.

## Known Limitations

- Participant listing does not currently implement pagination.
- Capacity validation is implemented, but simultaneous registrations may require additional database-level concurrency protection to prevent overbooking.
- Email delivery depends on valid SMTP configuration.
- Image uploads depend on valid Cloudinary configuration.

## Assumptions

- The platform supports organization accounts.
- Each organization manages its own events and registrations.
- Ticket categories are free; paid ticketing and payment processing are outside the current implementation.
- Public registration is available only for published events within their configured registration window.

## Demo Credentials

Add your own test credentials here before submission.

- **Organization Email:** Add test email
- **Password:** Add test password

Do not include real personal credentials or production secrets.

## Project Status

Core event management, organization authentication, landing page customization, dynamic registration forms, public registration, participant management, CSV export, and dashboard functionality have been implemented and manually tested.

## Author

**Anurudh Kumar**

- GitHub: [Anurudh1112](https://github.com/Anurudh1112)

