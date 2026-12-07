import type { RouteObject } from 'react-router'

import App from './App'
import LibraryPage from './pages/library/library-page'
import ArchivePage from './pages/archive/archive-page'
import StoragePage from './pages/storage/storage-page'
import SongPage from './pages/song/song-page'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <LibraryPage />
      },
      {
        path: '/archive',
        element: <ArchivePage />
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
