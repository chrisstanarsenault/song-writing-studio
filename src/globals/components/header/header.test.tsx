// src/header.test.tsx
// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import userEvent from '@testing-library/user-event'
import Header from './header'
import { routes } from '#routes'

afterEach(() => {
  cleanup()
})

test('Shows title, description and buttons', async () => {
  const screen = render(<Header title="Test Title" description="Test Description" />)

  expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument()

  expect(screen.getByText('Test Title')).toBeInTheDocument()
  expect(screen.getByText('Test Description')).toBeInTheDocument()
})

test("Doesn't show description if not provided", async () => {
  const screen = render(<Header title="Test Title" />)

  expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
  expect(screen.getByText('Test Title')).toBeInTheDocument()

  expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument()
})

test('Navigates from Library to Archive', async () => {
  const user = userEvent.setup()

  const router = createMemoryRouter(routes, {
    initialEntries: ['/']
  })

  render(<RouterProvider router={router} />)

  // Responsive CSS is not applied in JSDOM, so scope to the desktop sidebar.
  const sidebar = within(screen.getByRole('navigation', { name: '' }))

  expect(await screen.findByRole('heading', { name: 'Song Library' })).toBeInTheDocument()

  await user.click(sidebar.getByRole('link', { name: 'Archive' }))

  expect(await screen.findByRole('heading', { name: 'Archive' })).toBeInTheDocument()

  expect(screen.queryByRole('heading', { name: 'Song Library' })).not.toBeInTheDocument()

  expect(sidebar.getByRole('link', { name: 'Archive' })).toHaveAttribute('aria-current', 'page')
})
