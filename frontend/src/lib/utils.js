import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export const getFileUrl = (path) => {
  if (!path) return null;
  // Replace backslashes with forward slashes
  const cleanPath = path.replace(/\\/g, '/');
  // If path is already a full URL, return it
  if (cleanPath.startsWith('http')) return cleanPath;
  
  // Get base URL from env or default
  const baseUrl = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api', '') 
    : 'http://localhost:5000';
    
  // Ensure path doesn't start with slash if we append to base
  const relativePath = cleanPath.startsWith('/') ? cleanPath.slice(1) : cleanPath;
  
  return `${baseUrl}/${relativePath}`;
};
