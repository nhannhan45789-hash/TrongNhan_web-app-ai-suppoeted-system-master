'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Disable static generation - redirects immediately
export const dynamic = 'force-dynamic';

export default function Default() {
  const router = useRouter();
  
  useEffect(() => {
    // Use window.location for production builds
    if (typeof window !== 'undefined') {
      window.location.href = '/admin/dashboard';
    } else {
      router.replace('/admin/dashboard');
    }
  }, [router]);
  
  return null;
}
