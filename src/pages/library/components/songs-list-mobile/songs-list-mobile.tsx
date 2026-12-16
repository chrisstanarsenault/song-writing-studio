import { Link } from 'react-router'

import type { Song } from '#globals/types/global-types'

import { formatRelativeDate } from '#utils/formating'

import { GlobalButton } from '#globals/components/global-button/global-button'

import styles from './songs-list-mobile.module.css'

interface SongsListMobileProps {
  songs: Song[]
  filteredSongs: Song[]
  takesBySong: Map<string, number>
  clearFilters: () => void
}

export const SongsListMobile = ({ songs, filteredSongs, takesBySong, clearFilters }: SongsListMobileProps) => {
  return (
    <section className={styles.content}>
      {songs.length === 0 ? (
        <section className={styles.noSongsContainer}>
          <h4>No songs found</h4>
          <p>Create a new song to get started.</p>
        </section>
      ) : filteredSongs?.length === 0 ? (
        <section className={styles.noSongsContainer}>
          <h4>No matching songs</h4>
          <p>Try another search or clear your filters.</p>

          <GlobalButton onClick={clearFilters}>Clear filters</GlobalButton>
        </section>
      ) : (
        <section className={styles.contentItemsContainer}>
          {filteredSongs?.map(song => {
            return (
              <Link to={`/song/${song.id}`} key={song.id} className={styles.contentItem}>
                <h3>{song.title || 'Untitled song'}</h3>

                <p className={styles.contentItemStatus}>
                  {song.status} · {takesBySong.get(song.id) ?? 0} takes
                </p>
                <p className={styles.contentItemTagsDate}>
                  {song.tags.join(' · ')} {song.tags.length > 0 && '·'} Last edited{' '}
                  {formatRelativeDate(song.lastEdited)}
                </p>
              </Link>
            )
          })}
        </section>
      )}
    </section>
  )
}
