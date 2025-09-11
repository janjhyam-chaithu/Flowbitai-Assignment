# Smart Invoice Processor or PDF Viewer + Data Extraction Dashboard - Flowbit Internship Assignment

This project is a full-stack PDF invoice extraction dashboard built as part of the internship assignment for Flowbit Private Limited.

## Deployed Links

* **Web App:** [https://YOUR_WEB_APP_URL.vercel.app](https://YOUR_WEB_APP_URL.vercel.app)
* **API:** [https://YOUR_API_URL.vercel.app](https://YOUR_API_URL.vercel.app)

## Features

* **PDF Upload & Viewer:** Upload PDF invoices and view them in a pannable, zoomable interface with page navigation.
* **AI Data Extraction:** Use either Google Gemini or Groq to automatically extract structured data from invoices.
* **Full CRUD Functionality:**
    * **Create:** Save extracted and edited invoice data to MongoDB.
    * **Read:** View all saved invoices in a searchable list.
    * **Update:** Load any saved invoice back into the form for editing.
    * **Delete:** Remove invoice records from the database.
* **Dynamic Forms:** All extracted fields are editable, including dynamically adding or removing line items.

## Tech Stack

* **Monorepo:** Turborepo
* **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui
* **Backend:** Node.js, Express, TypeScript
* **Database:** MongoDB Atlas
* **AI:** Google Gemini & Groq APIs
* **File Storage:** Vercel Blob
* **Deployment:** Vercel

## Running Locally

1.  **Clone the repository:**
    ```bash
    git clone <YOUR_REPO_URL>
    cd flowbit-assignment
    ```

2.  **Install dependencies:**
    ```bash
    pnpm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the `apps/api` directory (`apps/api/.env`) and add the following variables:
    ```
    MONGODB_URI=your_mongodb_connection_string
    GEMINI_API_KEY=your_gemini_api_key
    GROQ_API_KEY=your_groq_api_key
    BLOB_READ_WRITE_TOKEN=your_vercel_blob_token
    ```

4.  **Run the development servers:**
    ```bash
    # Run both web and api apps
    pnpm dev
    ```
    * Frontend will be available at `http://localhost:3000`.
    * Backend will be available at `http://localhost:8000`.

## API Documentation

### Main Routes

* **`POST /api/invoices/upload`**: Uploads a PDF file.
    * Body: `multipart/form-data` with a `pdf` field.
    * Response: `{ "fileId": "string", "fileName": "string" }`

* **`POST /api/invoices/extract`**: Extracts data from an uploaded PDF.
    * Body: `{ "fileId": "string", "model": "gemini" | "groq" }`
    * Response: The extracted invoice JSON object.

* **`POST /api/invoices`**: Creates a new invoice record.
* **`GET /api/invoices`**: Lists all invoices. Supports search with `?q=...`.
* **`GET /api/invoices/:id`**: Gets a single invoice.
* **`PUT /api/invoices/:id`**: Updates an invoice.
* **`DELETE /api/invoices/:id`**: Deletes an invoice.