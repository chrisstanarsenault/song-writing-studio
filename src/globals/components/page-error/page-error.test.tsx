import { expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { PageError } from './page-error'
const BrokenPage = () => {
  throw new Error('Database unavailable')
}
test('provides a friendly recovery screen for a failed route', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const router = createMemoryRouter([{ path: '/', element: <BrokenPage />, errorElement: <PageError /> }])
  render(<RouterProvider router={router} />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t load this page')
  expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Return to library' })).toBeInTheDocument()
  log.mockRestore()
})
