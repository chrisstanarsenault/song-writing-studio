import { NavLink } from 'react-router'

import type { Song } from '#globals/types/global-types'

import { GlobalButton } from '#globals/components/global-button/global-button'

import styles from './songs-list-desktop.module.css'

interface SongsListDesktopProps {
  songs: Song[]
  filteredSongs: Song[]
  takesBySong: Map<string, number>
  isCreating?: boolean
  newSongClick: () => void
  clearFilters: () => void
}

export const SongsListDesktop = ({
  songs,
  filteredSongs,
  takesBySong,
  newSongClick,
  isCreating = false,
  clearFilters
}: SongsListDesktopProps) => {
  return (
    <section className={styles.content}>
      {songs.length === 0 ? (
        <section className={styles.noSongsContainer}>
          <h4>No songs found</h4>
          <p>Create a new song to get started.</p>

          <GlobalButton variant="primary" onClick={newSongClick} disabled={isCreating}>
            Create new song
          </GlobalButton>
        </section>
      ) : filteredSongs?.length === 0 ? (
        <section className={styles.noSongsContainer}>
          <h4>No matching songs</h4>
          <p>Try another search or clear your filters.</p>

          <GlobalButton onClick={clearFilters}>Clear filters</GlobalButton>
        </section>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Status</th>
                <th scope="col">Tags</th>
                <th scope="col">Last Edited</th>
                <th scope="col">Takes</th>
              </tr>
            </thead>

            <tbody className={styles.contentTableBody}>
              {filteredSongs?.map(song => {
                return (
                  <tr key={song.id} className={styles.contentTableRow}>
                    <td>
                      <NavLink to={`/song/${song.id}`}>{song.title || 'Untitled song'}</NavLink>
                    </td>
                    <td>{song.status}</td>
                    <td>{song.tags?.join(', ') || 'No tags'}</td>
                    <td>{new Date(song.lastEdited).toLocaleDateString()}</td>
                    <td>{takesBySong.get(song.id) ?? 0}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          <GlobalButton variant="primary" onClick={newSongClick} disabled={isCreating}>
            Create new song
          </GlobalButton>
        </>
      )}
    </section>
  )
}
