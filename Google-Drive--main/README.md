# Google Drive Clone

A full-stack, responsive web application that mimics the core functionalities of Google Drive. Built with the **MERN** stack (MongoDB, Express.js, React.js, Node.js) along with Cloudinary for file storage.

## Features & How They Work

### 1. User Authentication
* **Registration & Login**: Secure user authentication using email and password.
* **How it works**: Passwords are mathematically hashed using `bcryptjs` before being saved to MongoDB. On successful login, the server generates a JSON Web Token (JWT). The frontend stores this token and sends it as a Barer Token in the headers of subsequent API requests to access protected routes.

### 2. File & Folder Management
* **Upload Files**: Users can upload files securely.
* **Create Nested Folders**: Hierarchical directory structure support.
* **Rename/Move**: Edit the names of your assets.
* **How it works**: 
  * The frontend uses `react-dropzone` for drag-and-drop file uploads. 
  * The backend process uploads via `multer` and `multer-storage-cloudinary`. The file streams directly to **Cloudinary**, a cloud media storage service, bypassing local storage limitations. 
  * Cloudinary returns a secure URL and `public_id`, which are then stored as a document in **MongoDB** under the user's account, tied to a specific folder reference.

### 3. Trash & Auto-Cleanup
* **Soft Delete (Move to Trash)**: Files and folders aren't immediately deleted.
* **Restore**: Bring back items from the trash bin to your active drive.
* **Automated 24-Hour Deletion**: Automatically frees up space.
* **How it works**: Deleting an item toggles an `isTrashed` boolean in the database and records the `trashedAt` timestamp. The Node.js backend runs a `setInterval` cron-like automated cleanup task every minute. It queries MongoDB for items trashed more than 24 hours ago, permanently destroying the corresponding media in Cloudinary and deleting the database document to recalculate the user's used storage.

### 4. Secure File Sharing
* **Public Links**: Generate secure URLs to share files.
* **Password Protection**: Restrict access to a shared file using a password.
* **One-time Downloads**: Allow a file to be downloaded only once.
* **How it works**: A unique share link is generated. If a user sets a password, it's hashed and saved in the File document. When a guest accesses the link, the frontend prompts for the password, which the backend verifies. If "One-time download" is toggled, the backend flags the file as consumed or deletes the asset immediately after the first successful stream/download.

### 5. Modern UI & Animations
* **Responsive Layout**: Designed for mobile, tablet, and desktop screens.
* **Interactive Feedback**: Toast notifications and smooth transitions.
* **How it works**: The user interface relies on **Tailwind CSS** for rapid styling, a dark-mode-first approach, and CSS grid/flexbox layouts. **Framer Motion** orchestrates fluid entry, exit, and hover animations, making the drive feel dynamic and snappy.

---

## 🛠️ Technology Stack

**Frontend:**
* [React](https://reactjs.org/) (with Vite)
* [Tailwind CSS](https://tailwindcss.com/)
* [Framer Motion](https://www.framer.com/motion/) (Animations)
* Lucide React (Icons)
* React Dropzone & React Hot Toast

**Backend:**
* [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/)
* [MongoDB](https://www.mongodb.com/) & Mongoose
* JWT (JSON Web Tokens)
* Bcrypt & Multer

**Cloud & Storage:**
* [Cloudinary](https://cloudinary.com/)

---

## 🚀 Installation & Setup

### Prerequisites
Make sure you have Node.js and MongoDB installed, and set up a Free Cloudinary account.

### 1. Clone & Install Dependencies
\`\`\`bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
\`\`\`

### 2. Environment Variables
Create a \`.env\` file in the `backend` folder with the following credentials:
\`\`\`env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
\`\`\`

### 3. Run the Application
You can run the frontend and backend servers concurrently or in separate terminal windows.

**Backend:**
\`\`\`bash
cd backend
npm run dev
\`\`\`

**Frontend:**
\`\`\`bash
cd frontend
npm run dev
\`\`\`

The app will become available at `http://localhost:5173`.