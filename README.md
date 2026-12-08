# Gym Tracker

Personal training tracker: an installable Angular PWA (`frontend/`) backed by a Spring Boot API (`backend/`).

- **Workout logging** with the next workout picked automatically from a rotation (not tied to weekdays), per-set load / reps / RIR, warm-up sets, rest timer, and a draft saved on the phone so nothing is lost mid-session.
- **Load progression**: each exercise suggests the next load or rep target using double progression (see `PROGRAM.md`).
- **Cardio logging**, inside a lifting session or on its own.
- **Exercise history** with an estimated-1RM chart per lift.
- **Unlockable reports**: every 30 sessions unlock a report for those 30 sessions. From report 2 on, each report compares the block against the average of all earlier blocks.

## Run locally

```bash
# API on :8080 (H2 file database in backend/data, user bernardo / change-me)
cd backend && mvn spring-boot:run

# PWA on :4200 (proxies /api to :8080)
cd frontend && npm install && npx ng serve
```

Tests: `cd backend && mvn test`.

## Free hosting (about 20 minutes, no credit card)

| Piece | Service | Free tier notes (checked Dec 2026) |
|---|---|---|
| Database | [Neon](https://neon.com) Postgres | 1 GB storage per project, 100 compute-hours/month, sleeps after 5 min idle, no expiry |
| API | [Render](https://render.com) web service (Docker) | 750 instance-hours/month, sleeps after 15 min idle, ~1 min to wake |
| PWA | [Vercel](https://vercel.com) Hobby | static hosting + rewrite of `/api/*` to Render, so no CORS setup |

Render's own free Postgres is deleted 30 days after creation, which is why the database lives on Neon.

### 1. Neon (database)
1. Sign up at neon.com with GitHub, create a project `gym-tracker` in the region closest to you (e.g. AWS São Paulo or US East).
2. On the project dashboard click **Connect**, turn **Connection pooling off**, and copy the connection string. It looks like
   `postgresql://neondb_owner:PASSWORD@ep-xxxx.sa-east-1.aws.neon.tech/neondb?sslmode=require`.
3. Split it into the three values the API needs:
   - `DATABASE_URL` = `jdbc:postgresql://ep-xxxx.sa-east-1.aws.neon.tech/neondb?sslmode=require`
   - `DATABASE_USERNAME` = `neondb_owner`
   - `DATABASE_PASSWORD` = `PASSWORD`

### 2. Render (API)
1. Sign up at render.com with GitHub and allow access to the `gym-tracker` repo.
2. **New > Blueprint**, pick this repo. Render reads `render.yaml` and creates the free `gym-tracker-api` Docker service.
3. Fill in the environment variables it asks for:
   - the three `DATABASE_*` values from Neon
   - `APP_USERNAME` / `APP_PASSWORD`: the login you'll use in the app (pick a long password)
   - `ALLOWED_ORIGINS`: your Vercel URL from step 3 (you can put `https://example.com` now and fix it later; it only matters if you call the API directly)
4. Wait for the first deploy (5-10 min), then open `https://<your-service>.onrender.com/api/health`, which should show `{"status":"ok"}`. The database tables and your program are created automatically on first start.

### 3. Vercel (PWA)
1. Edit `frontend/vercel.json` and replace `REPLACE-WITH-YOUR-RENDER-URL` with your Render service name. Commit and push.
2. Sign up at vercel.com with GitHub, **Add New > Project**, import the repo, set **Root Directory** to `frontend`. Framework preset: Angular (build settings come from `vercel.json`). Deploy.
3. Open the Vercel URL on your phone, sign in, then **Add to Home Screen** (iOS Safari: Share > Add to Home Screen; Android Chrome: menu > Install app).

### Optional: avoid the 1-minute wake-up
The app pings the API as soon as it opens, so it is usually awake by the time you start logging. If the wait bothers you, a free monitor such as cron-job.org or UptimeRobot hitting `/api/health` every 10 minutes during your gym hours keeps it warm (one service running all month uses ~744 of the 750 free hours).

## Backups
Neon's free plan keeps a short restore window. For a personal copy, run once in a while:
`pg_dump "postgresql://...neon.tech/neondb?sslmode=require" > gym-backup.sql`

## Credits
Exercise illustrations: [Everkinetic](https://github.com/everkinetic/data) (Greg Priday), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), resized and converted to WebP. See `frontend/public/exercises/LICENSE.md`.
