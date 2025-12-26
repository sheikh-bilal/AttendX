import './globals.css';

export const metadata = {
  title: 'Face Attendance System',
  description: 'Face Recognition Attendance Tracking System',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
