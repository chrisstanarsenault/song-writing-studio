import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { toast } from 'react-toastify'

import { songsTable, recordingDetailsTable } from '#lib/db.ts'
import { restoreSong, deleteSong } from '#features/songs/song-data'

import type { Song } from '#globals/types/global-types.tsx'

import Header from '#globals/components/header/header.tsx'
import ArchiveCard from '#pages/archive/components/archive-card/archive-card'

import styles from './archive-page.module.css'

const ArchivePage = () => {
  const [searchQuery, setSearchQuery] = useState('')

  const archivedSongs = useLiveQuery(async () => {
    try {
      const songList = await songsTable.toArray()

      return songList.filter((song: Song) => song.archivedAt !== null)
    } catch (error) {
      toast.error('Error fetching archived songs: ' + error)
      console.error('Error fetching archived songs: ' + error)
      throw error
    }
  })

  const recordings = useLiveQuery(() => recordingDetailsTable.toArray(), [])

  const takesBySong = new Map<string, number>()

  for (const recording of recordings ?? []) {
    const count = takesBySong.get(recording.songId) ?? 0
    takesBySong.set(recording.songId, count + 1)
  }

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value)
  }

  const filteredArchivedSongs = archivedSongs?.filter(song => {
    console.log('song takes', song)
    const matchesSearch = song.title.toLowerCase().includes(searchQuery.trim().toLowerCase())

    return matchesSearch
  })

  const handleRestore = async (songId: string) => {
    try {
      await restoreSong(songId)
    } catch (error) {
      toast.error('Error restoring song: ' + error)
      console.error('Error restoring song: ' + error)
      throw error
    }
  }

  const handleDelete = async (songId: string) => {
    try {
      await deleteSong(songId)
    } catch (error) {
      toast.error('Error deleting song: ' + error)
      console.error('Error deleting song: ' + error)
      throw error
    }
  }
  return (
    <section className={styles.background}>
      <Header title="Archive" description="A place for songs you may return to." />

      <section className={styles.archivePageInfoContainer}>
        <div className={styles.archivePageInfoItem}>
          <h3 className={styles.archivePageInfoItemTitle}>Archived, not deleted</h3>
          <p className={styles.archivePageInfoItemDescription}>
            Your lyrics, notes, and audio stay together. Restore a song to put it back in your library.
          </p>
        </div>
      </section>

      <input
        id="archive-search"
        type="text"
        placeholder="Search archived songs..."
        className={styles.archiveSearchInput}
        value={searchQuery}
        onChange={handleSearch}
      />

      <section className={styles.archiveSongsContainer}>
        <p className={styles.archiveSongsCount}>{filteredArchivedSongs?.length} archived songs</p>

        <div className={styles.archiveSongsList}>
          {filteredArchivedSongs?.length === 0 ? (
            <div>No archived songs found</div>
          ) : (
            filteredArchivedSongs?.map((song: Song) => (
              <ArchiveCard
                key={song.id}
                title={song.title}
                tags={song.tags}
                archivedAt={song.archivedAt ?? ''}
                takes={takesBySong.get(song.id) ?? 0}
                onRestore={() => {
                  handleRestore(song.id)
                }}
                onDelete={() => {
                  handleDelete(song.id)
                }}
              />
            ))
          )}
        </div>
      </section>
    </section>
  )
}

export default ArchivePage
