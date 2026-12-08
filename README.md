# Karobar Backend Server

A Node.js/TypeScript backend API server for an e-commerce platform, built with Express.js and Mongoose. This server provides comprehensive functionality for user management, authentication, inventory, financial operations, HRM, and more.

## Features

- **User Management**: Complete user CRUD operations with role-based access control
- **Authentication**: JWT-based authentication with login, signup, password reset, and OTP verification
- **Authorization**: Permission-based middleware for secure API access
- **Multi-Module Support**: Handles cargo, inventory, financial, HRM, subscription, and notification modules
- **API Documentation**: Integrated Swagger UI for API documentation
- **Database**: MongoDB integration with Mongoose ODM
- **Security**: Helmet for security headers, CORS support, password hashing with bcrypt
- **File Handling**: Multer for file uploads, Sharp for image processing
- **Notifications**: Firebase integration for push notifications
- **Email Services**: Nodemailer for email functionality
- **AI Integration**: Google Generative AI and OpenAI support
- **Logging**: Winston for comprehensive logging
- **Scheduling**: Node-cron for scheduled tasks

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JSON Web Tokens (JWT)
- **Validation**: Zod
- **Documentation**: Swagger/OpenAPI
- **Testing**: (Not specified in code)
- **Deployment**: Docker support

## Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd karobar_backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory with the following variables:
   ```
   PORT=8080
   MONGODB_URI=mongodb://localhost:27017/karobar
   JWT_SECRET=your-jwt-secret
   # Add other required environment variables
   ```

4. Build the project:
   ```bash
   npm run build
   ```

## Usage

### Development
```bash
npm run dev
```

### Production
```bash
npm run build
npm start
```

The server will start on port 8080 (or the port specified in your `.env` file).

## API Endpoints

### Base URL
```
http://localhost:8080/api/v1/en
```

### Authentication Endpoints
- `POST /login` - User login
- `POST /signup` - User registration
- `POST /change-password` - Change password
- `POST /forgot-password` - Request password reset
- `POST /verifyOTP/:token` - Verify OTP
- `POST /reset-password` - Reset password

### User Management
- `GET /user` - Get all users
- `GET /user/{id}` - Get user by ID
- `PATCH /user/{id}` - Update user
- `DELETE /user` - Delete users
- `GET /profile` - Get current user profile

### Other Modules
- **Notifications**: `/notification` routes
- **Permissions**: `/permission` routes
- **Cargo**: `/cargo` routes
- **Inventory**: `/inventory` routes
- **Financial**: `/financial` routes
- **HRM**: `/hrm` routes
- **Subscription**: `/subscription` routes
- **Settings**: `/setting` routes

### Health Check
- `GET /health` - Server health check

## Project Structure

```
karobar_backend/
├── api/
│   ├── controller/          # Request handlers
│   ├── middleware/          # Custom middleware
│   ├── model/               # Mongoose models
│   ├── routes/              # API routes
│   ├── types/               # TypeScript type definitions
│   └── utilities/           # Helper functions
├── app/
│   └── app.ts               # Main application setup
├── config/
│   ├── routes.ts            # Route configuration
│   ├── swagger.ts           # Swagger configuration
│   └── firebaseAdmin.ts     # Firebase admin setup
├── database/
│   └── mongoose.ts          # Database connection
├── logs/                    # Application logs
├── utils/
│   └── logUtils.ts          # Logging utilities
├── Dockerfile               # Docker configuration
├── package.json             # Dependencies and scripts
├── tsconfig.json            # TypeScript configuration
└── README.md                # This file
```

## User Model

The User model includes the following key fields:
- `organization`: Reference to organization
- `email`: User email (unique)
- `password`: Hashed password
- `role`: User role (enum)
- `financialInfo`: Financial details
- `commonInfo`: Personal information
- `identityInformation`: Identity documents
- `isActive`: Account status
- `isSuperAdmin`: Super admin flag

## Environment Variables

Create a `.env` file with the following variables:
- `PORT`: Server port (default: 8080)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `FIREBASE_PROJECT_ID`: Firebase project ID
- `EMAIL_USER`: Email service username
- `EMAIL_PASS`: Email service password
- `OPENAI_API_KEY`: OpenAI API key
- `GOOGLE_AI_API_KEY`: Google AI API key

## Docker Support

Build and run with Docker:
```bash
docker build -t karobar-backend .
docker run -p 8080:8080 karobar-backend
```

## API Documentation

Access Swagger UI documentation at:
```
http://localhost:8080/api/v1/en/docs
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

ISC License

## Version

1.0.0
