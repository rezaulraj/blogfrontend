// src/api.js
import axios from "axios";

// Create axios instance with default config
const api = axios.create({
  baseURL:
    process.env.NODE_ENV === "production"
      ? process.env.REACT_APP_API_URL
      : "http://localhost:5000/api",
  timeout: 10000,
  withCredentials: true, // Send cookies if needed
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// API methods
export const postAPI = {
  // Get all posts
  getPosts: (params = {}) => api.get("/posts", { params }),

  // Get single post by slug
  getPost: (slug) => api.get(`/posts/${slug}`),

  // Create new post
  createPost: (postData) => api.post("/posts", postData),

  // Update post
  updatePost: (id, postData) => api.put(`/posts/${id}`, postData),

  // Delete post
  deletePost: (id) => api.delete(`/posts/${id}`),

  // Upload image
  uploadImage: (formData) =>
    api.post("/posts/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  // Delete image
  deleteImage: (publicId) => api.delete(`/posts/upload/${publicId}`),
};

export const authAPI = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (userData) => api.post("/auth/register", userData),
  getProfile: () => api.get("/auth/profile"),
};

export const userAPI = {
  getUsers: () => api.get("/users"),
  getUser: (id) => api.get(`/users/${id}`),
};

export default api;
