# Google Drive Clone

A **MERN** stack (MongoDB, Express.js, React.js, Node.js) based cloud storage application inspired by Google Drive.

## Technologies Used
* React.js
* Node.js
* Express.js
* MongoDB
* Cloudinary
* JWT

### 1. User Authentication and Security
* JSON Web TOKEN (JWT)
* Cloudinary

### 2. Main modules
1. User Authentication
2. File Management
3. Folder Management
4. File Sharing
5. Storage Management

### 3. File Management
* Multer
* Cloudinary

### 4. Version Control
* Git
* GitHub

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