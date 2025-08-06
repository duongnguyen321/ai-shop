import { auth } from '../../../../auth';
import { redirect } from '@/i18n/navigation';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { Card } from '@heroui/react';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // Check if user is authenticated and has admin role
  if (!session) {
    redirect({href: '/auth/signin', locale: 'vi'});
  }

  const userRole = (session!.user as any)?.role;
  if (userRole !== 'admin' && userRole !== 'superadmin') {
    redirect({href: '/', locale: 'vi'});
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-content1 via-background to-content2 theme-transition">
      <AdminNavigation userRole={userRole} />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <Card className="glass shadow-xl border border-divider/50">
            <div className="p-6">
              {children}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}