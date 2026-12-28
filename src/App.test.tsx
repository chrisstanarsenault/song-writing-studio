// src/App.test.tsx
// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { expect, test } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { routes } from './routes'

test('navigates from Library to Archive', async () => {
  const user = userEvent.setup()

  const router = createMemoryRouter(routes, {
    initialEntries: ['/']
  })

  render(<RouterProvider router={router} />)

  // Responsive CSS is not applied in JSDOM, so scope to the desktop sidebar.
  const sidebar = within(screen.getByRole('navigation', { name: '' }))

  expect(await screen.findByRole('heading', { name: 'Song Library' })).toBeInTheDocument()
  expect(sidebar.getByRole('link', { name: 'Library' })).toBeInTheDocument()

  await user.click(sidebar.getByRole('link', { name: 'Archive' }))

  expect(await screen.findByRole('heading', { name: 'Archive' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Song Library' })).not.toBeInTheDocument()

  expect(sidebar.getByRole('link', { name: 'Archive' })).toHaveAttribute('aria-current', 'page')
})
