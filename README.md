# lend-web

Next.js and shadcn/ui web project for Lend.

## Routes

- `/` shows the temporary landing page.
- `admin.getlend.dev` shows the Firebase-protected admin console.
- `/admin` and `/admin/*` intentionally return 404. The admin route tree stays internal and is reached through the admin subdomain rewrite in `middleware.ts`.
- Override the admin host with `NEXT_PUBLIC_ADMIN_HOST`.

## Admin Auth

The admin console uses Firebase Auth email/password sign-in. The signed-in Firebase user must have a custom claim:

```json
{
  "admin": true,
  "adminType": "superadmin"
}
```

Copy `.env.example` to `.env.local` and fill in the Firebase public web config before running locally. Admin user management also expects these function URLs:

```bash
NEXT_PUBLIC_ADMIN_CREATE_ADMIN_FUNCTION_URL=
NEXT_PUBLIC_ADMIN_UPDATE_ADMIN_FUNCTION_URL=
NEXT_PUBLIC_ADMIN_DELETE_ADMIN_FUNCTION_URL=
```

## Commands

```bash
npm install
npm run dev
npm run lint
npm run build
```
