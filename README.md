# Alumni Influencer Platform

## CW1 & CW2 - 6COSC022W Advanced Server Side Web Development

GitHub: https://github.com/NazraR123/alumni-api

## Tech Stack
- Node.js + Express.js
- MongoDB + Mongoose
- EJS Templates
- Chart.js
- JWT + bcryptjs

## Setup Instructions

### 1. Clone the repo
git clone https://github.com/NazraR123/alumni-api

### 2. Install dependencies
npm install

### 3. Configure environment
Copy .env.example to .env and fill in values

### 4. Start MongoDB
mongod

### 5. Start server
npm run dev

### 6. Access the app
- Dashboard: http://localhost:3000/login
- API Docs:  http://localhost:3000/api-docs

## API Key Types
| Client | Permissions |
|--------|-------------|
| Analytics Dashboard | read:alumni, read:analytics |
| Mobile AR App | read:alumni_of_day |

## Folder Structure
- src/           CW1 API (controllers, models, routes, middleware)
- dashboard/     CW2 Web Client (views, routes, controllers)
- server.js      Application entry point
