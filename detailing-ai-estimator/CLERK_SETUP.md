# Clerk Setup Instructions

This document provides detailed instructions on how to set up the Clerk dashboard for the Detailing AI Estimator application.

## 1. Create a Clerk Application

1.  Go to the [Clerk Dashboard](https://dashboard.clerk.com/) and create a new application.
2.  Give your application a name, e.g., "Detailing AI Estimator".
3.  Choose the authentication methods you want to support.

## 2. Enable Organizations

Organizations are used to represent the tenants (detailing businesses) in the application.

1.  In the Clerk Dashboard, go to **Organizations**.
2.  Enable Organizations for your application.

## 3. Define Roles

Roles are used to control access to different parts of the application.

1.  In the Clerk Dashboard, go to **Roles**.
2.  Create the following roles:
    *   `Admin`: Can manage tenants, users, and pricing models.
    *   `Detailer`: Can view assessments and estimates for their tenant.
    *   `Client`: Can create assessments and view their own estimates.

## 4. Create a JWT Template

A JWT template is required to securely communicate with the Convex backend.

1.  In the Clerk Dashboard, go to **JWT Templates**.
2.  Create a new template and select the **Convex** preset.
3.  **Do not rename the JWT token.** It must be called `convex`.
4.  Copy the **Issuer URL** and save it. You will need it for your environment variables.

## 5. Set up Webhooks

Webhooks are used to sync user data from Clerk to your Convex database.

1.  In the Clerk Dashboard, go to **Webhooks**.
2.  Create a new webhook and set the **Endpoint URL** to `https://<your-convex-deployment-url>/clerk`. You can get your Convex deployment URL by running `npx convex deploy`.
3.  Select the following events:
    *   `user.created`
    *   `user.updated`
    *   `user.deleted`
4.  Copy the **Webhook Secret** and save it. You will need it for your environment variables.

## 6. Configure Environment Variables

Add the following environment variables to your `.env.local` file:

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=<your-clerk-publishable-key>
CLERK_SECRET_KEY=<your-clerk-secret-key>
CLERK_JWT_ISSUER_DOMAIN=<your-jwt-issuer-url>
CLERK_WEBHOOK_SECRET=<your-webhook-secret>
```

You can find the `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in the **API Keys** section of the Clerk Dashboard.
