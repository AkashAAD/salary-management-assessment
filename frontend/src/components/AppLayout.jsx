import { NavLink, Outlet } from 'react-router'

const LINKS = [
  { to: '/employees', label: 'Employees' },
  { to: '/insights', label: 'Salary insights' },
]

export function AppLayout() {
  return (
    <>
      <header className="border-b">
        <nav className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <span className="font-semibold">Salary Management</span>
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                isActive ? 'font-medium underline underline-offset-4' : 'text-muted-foreground'
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <Outlet />
      </main>
    </>
  )
}
