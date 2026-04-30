'use client';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import useThemeStore from '@/store/themeStore';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export default function RootLayout({ children }) {
  const { theme } = useThemeStore();
  
  return (
    <html lang="vi" className={theme === 'dark' ? 'dark' : ''} suppressHydrationWarning>
      <head suppressHydrationWarning>
        <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body 
        className={theme === 'dark' 
          ? 'bg-gray-900 text-gray-200' 
          : 'bg-white text-gray-900'
        } 
        style={{ fontFamily: 'Roboto, sans-serif' }}
        suppressHydrationWarning
      >
        <AuthProvider>
          <Navbar />
          <main className="container mx-auto p-4 min-h-screen">
            {children}
          </main>
          <footer className={`text-center p-4 mt-8 ${theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
            © 2024 Truyện Hay - Đọc truyện online
          </footer>
        </AuthProvider>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </body>
    </html>
  );
}