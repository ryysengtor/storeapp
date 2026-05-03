export const metadata = {
  title: 'Admin Dashboard - Digital Store',
  description: 'Admin panel for managing your digital store',
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-neu-cream">
      {children}
    </div>
  )
}
