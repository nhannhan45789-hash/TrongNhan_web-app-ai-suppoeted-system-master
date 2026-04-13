import { redirect } from 'next/navigation';

// Disable static generation - redirects immediately
export const dynamic = 'force-dynamic';

export default function Home({}) {
  redirect('/auth/sign-in');
}
