import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/layout/Navbar';
import Home from './pages/blog/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
// Placeholder imports for future routes
// import PostDetail from './pages/blog/PostDetail';
// import CreatePost from './pages/blog/CreatePost';
// import EditPost from './pages/blog/EditPost';
// import Dashboard from './pages/dashboard/Dashboard';
// import ProtectedRoute from './routes/ProtectedRoute';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected Routes Example */}
            {/* <Route element={<ProtectedRoute />}>
              <Route path="/write" element={<CreatePost />} />
              <Route path="/edit/:id" element={<EditPost />} />
              <Route path="/dashboard" element={<Dashboard />} />
            </Route> */}
            
            <Route path="*" element={<div className="text-center py-20 text-2xl font-semibold">404 - Page Not Found</div>} />
          </Routes>
        </main>
        <footer className="py-6 text-center text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-800">
          <p>© {new Date().getFullYear()} BlogPlatform. All rights reserved.</p>
        </footer>
      </div>
      <Toaster position="bottom-right" toastOptions={{ className: 'dark:bg-dark dark:text-white' }} />
    </Router>
  );
}

export default App;
