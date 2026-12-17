# StudyDesk – Student Notes and Exam Preparation System

StudyDesk is a full-stack web application developed using the MERN stack to help students manage academic resources and organize exam preparation in one place.

## Features

- User Registration and Login
- Subject Management
- Digital Notes and PDF Upload
- PDF Reader and Annotations
- Syllabus Import and Unit-wise Organization
- Previous-Year Question Paper Management
- Preparation Tracker
- Academic Task Management
- Dashboard

## Technologies Used

- **Frontend:** React.js, Vite, HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT, bcryptjs
- **API:** Axios, REST APIs
- **Deployment:** Vercel, Render, MongoDB Atlas

## Installation

**1. Clone the repository**
```bash
git clone [https://github.com/Itskashika/StudyDesk.git](https://github.com/Itskashika/StudyDesk.git)
cd StudyDesk
```

**2. Install backend dependencies**
```bash
cd server
npm install
```

Create a `.env` file in the server folder:
```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
```

Start backend:
```bash
npm run dev
```

**3. Install frontend dependencies**

Open another terminal:
```bash
cd client
npm install
```

Create a `.env` file in the client folder:
```env
VITE_API_URL=http://localhost:5000/api
```

Start frontend:
```bash
npm run dev
```

## Live Demo

Frontend: [Add your Vercel URL]

Backend: https://studydesk-backend-hbh9.onrender.com

## Future Enhancements

- Automatic question-to-unit classification
- Smart study timetable
- Advanced preparation analytics
- Mobile application

## Author

**[Your Name]**

Master of Computer Applications (MCA) – Semester III

## License

Developed as an academic project.
