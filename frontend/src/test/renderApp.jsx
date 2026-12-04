import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '@/routes'

/** Renders the real route table at `path`. */
export function renderApp(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })

  return { router, user: userEvent.setup(), ...render(<RouterProvider router={router} />) }
}
