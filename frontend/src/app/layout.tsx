import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

export const metadata = {
  title: 'NexaSoft Treasury System',
  description: 'Manage branches, cash flows, and daily folios.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
