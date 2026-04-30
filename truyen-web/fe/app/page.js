'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function HomeRedirect() {
  const router = useRouter();
  
  useEffect(() => {
    router.replace('/trang-chu');
  }, [router]);
  
  return null;
}