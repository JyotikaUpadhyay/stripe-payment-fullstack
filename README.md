# Stripe Payments Fullstack (React + Express)

## Setup
### Backend
cd backend
npm i
Create .env with:
PORT=5000
STRIPE_SECRET_KEY=...
CLIENT_URL=http://localhost:5173

npm run dev

### Frontend
cd frontend
npm i
Create .env with:
VITE_BACKEND_URL=http://localhost:5000

npm run dev

## Webhook (optional)
stripe listen --forward-to localhost:5000/api/webhook
Add STRIPE_WEBHOOK_SECRET to backend .env
