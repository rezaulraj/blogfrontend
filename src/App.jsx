import React from "react";
import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import { AuthProvider } from "./context/AuthContext";
import Layout from "./layout/Layout";
import NotFound from "./components/NotFound";
import BlogPosts from "./pages/BlogPosts";
import CreateBlogs from "./pages/CreateBlogs";
import "./App.css";
function App() {
  
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected Routes inside Layout */}
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/users" element={<div>Users Page</div>} />
          <Route path="/blogs/new" element={<CreateBlogs />} />
          <Route path="/blogs" element={<BlogPosts />} />
          <Route path="/*" element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
