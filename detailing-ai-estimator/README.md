# Detailing AI Estimator

This is a Next.js application that allows clients of a detailing business to get an AI-generated service estimate for their vehicle.

## Features

*   **Multi-tenant Architecture:** Supports multiple detailing businesses.
*   **Authentication and Authorization:** Uses Clerk for user and organization management.
*   **QR Code Landing Page:** A dynamic landing page for clients to start the self-assessment process.
*   **Multi-Step Self-Assessment Form:** A user-friendly form to collect client and vehicle information.
*   **VIN Scanning:** A client-side VIN scanner to automatically populate vehicle details.
*   **AI Dynamic Pricing Engine:** Uses an AI model to generate dynamic pricing based on the vehicle's condition.
*   **Estimate Generation and Display:** Generates and displays a detailed estimate to the client.

## Technology Stack

*   **Frontend:** Next.js 15, TypeScript, Vercel AI SDK
*   **Backend:** Convex, Clerk, Ollama
*   **Deployment:** Vercel

## Local Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd detailing-ai-estimator
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env.local` file in the root of the project and add the following environment variables. You will need to get these keys from the respective services.

    ```
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
    CLERK_SECRET_KEY=...
    NEXT_PUBLIC_STRICH_LICENSE_KEY=...
    CONVEX_DEPLOYMENT=...
    NEXT_PUBLIC_CONVEX_URL=...
    ```

4.  **Set up Clerk:**
    *   Create a new application on [Clerk](https://clerk.com/).
    *   In your Clerk dashboard, create the following roles: `Admin`, `Detailer`, `Client`.
    *   Get your publishable key and secret key and add them to your `.env.local` file.

5.  **Set up Convex:**
    *   Run `npx convex dev` to start the Convex development server. This will also populate the `CONVEX_DEPLOYMENT` and `NEXT_PUBLIC_CONVEX_URL` environment variables in your `.env.local` file.

6.  **Set up STRICH:**
    *   Create a free trial account on [STRICH](https://strich.io/).
    *   Create a new license key and add it to your `.env.local` file.

7. **Set up VIN Decoder:**
    * The application uses the `apiverve` VIN decoder API. No API key is required for the free tier.

8.  **Run the application:**
    ```bash
    npm run dev
    ```

    The application will be available at `http://localhost:3000`.

## Deployment on Vercel

1.  **Push your code to a Git repository.**

2.  **Create a new project on Vercel and import your repository.**

3.  **Configure the environment variables in the Vercel project settings.** You will need to add the same environment variables as in your `.env.local` file.

4.  **Deploy the application.** Vercel will automatically build and deploy your application.

## How it Works

1.  A client scans a QR code that contains a link to the application, with the `tenantId` in the URL.
2.  The client is taken to a landing page where they can start the self-assessment.
3.  The client fills out a multi-step form with their information, vehicle details, and a description of the vehicle's condition.
4.  The client can use the VIN scanner to automatically populate the vehicle details. The application uses a free VIN decoding API to get the vehicle's make, model, and year.
5.  When the form is submitted, a Convex action is triggered that calls an Ollama model to get a dynamic pricing adjustment.
6.  A Convex function calculates the final estimate and saves it to the database.
7.  The client is redirected to a page where they can see the detailed estimate.

## Known Issues

*   **Convex API Generation:** The `convex dev` command is currently failing in some environments, which prevents the Convex API files from being regenerated. This is a critical issue that needs to be resolved for the application to work correctly.
*   **Frontend Verification:** The frontend verification tests could not be run due to an issue with starting the Next.js development server in the environment.
