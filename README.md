# CloudWise
Service-model and cost advisor. Roll no. 2500320100600.

## Run on your Mac
Create a free MongoDB Atlas cluster first. Then, in `backend/`:

    npm install
    MONGODB_URI="..." EVAL_EMAIL="evaluator@cloudwise.test" EVAL_PASSWORD="..." TOKEN_SECRET="long-random-text" npm start

In a second terminal, in `frontend/`: `npm install && npm run dev`

## Deploy
1. Push this folder to a public GitHub repository from your own account.
2. Atlas: create a database user and allow Render to connect (Network Access).
3. Render Web Service: root `backend`, build `npm install`, start `npm start`. Add the four variables above.
4. Vercel: root `frontend`, variable `VITE_API_URL` = your Render URL (no trailing slash).
5. On Render, add `FRONTEND_URL` = your Vercel URL (no trailing slash) and redeploy.
