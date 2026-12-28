import type { RouteObject } from 'react-router'

import App from './App'
import { PageError } from '#globals/components/page-error/page-error'
import LibraryPage from './pages/library/library-page'
import ArchivePage from './pages/archive/archive-page'
import StoragePage from './pages/storage/storage-page'
import SongPage from './pages/song/song-page'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <App />,
    errorElement: <PageError />,
    children: [
      {
        index: true,
        element: <LibraryPage />,
        errorElement: <PageError />
      },
      {
        path: '/archive',
        element: <ArchivePage />,
        errorElement: <PageError />
      },
      {
        path: '/storage',
        element: <StoragePage />
      },
      {
        path: '/song/:songId',
        element: <SongPage />
      }
    ]
  }
]
