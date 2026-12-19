import { redirect } from 'next/navigation';
import AdminHeader from '@/components/admin/AdminHeader';
import { getSession } from '@/lib/admin-api';
import styles from '@/components/admin/admin.module.css';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect('/admin/login');

  return (
    <div className={styles.shell}>
      <AdminHeader user={user} />
      <main className={`${styles.wrap} ${styles.main}`}>{children}</main>
    </div>
  );
}
