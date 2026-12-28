import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { toast } from 'react-toastify'

import { songsTable, recordingDetailsTable } from '#lib/db.ts'
import { restoreSong, deleteSong } from '#features/songs/song-data'

import type { Song } from '#globals/types/global-types.tsx'

import Header from '#globals/components/header/header.tsx'
import ArchiveCard from '#pages/archive/components/archive-card/archive-card'
import { GlobalButton } from '#globals/components/global-button/global-button'
import { ConfirmationModal } from '#globals/components/confirmation-modal/confirmation-modal.tsx'

import styles from './archive-page.module.css'

const ArchivePage = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [songIdToDelete, setSongIdToDelete] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const archiveResult = useLiveQuery(async () => {
    try {
      const songs = await songsTable.toArray()

      return {
        status: 'success' as const,
        items: songs.filter((song: Song) => song.archivedAt !== null)
      }
    } catch (error) {
      console.error('Error fetching archived songs: ' + error)
      return {
        status: 'error' as const
      }
    }
  })

  const recordings = useLiveQuery(() => recordingDetailsTable.toArray(), [])

  const takesBySong = new Map<string, number>()

  for (const recording of recordings ?? []) {
    const count = takesBySong.get(recording.songId) ?? 0
    takesBySong.set(recording.songId, count + 1)
  }

  if (archiveResult === undefined) {
    return <p role="status">Loading archive...</p>
  }

  if (archiveResult.status === 'error') {
    return <p role="alert">Couldn’t load archived songs. Please reload to try again.</p>
  }

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value)
  }

  const archivedSongs = archiveResult.items

  const filteredArchivedSongs = archivedSongs?.filter(song => {
    const matchesSearch = song.title.toLowerCase().includes(searchQuery.trim().toLowerCase())

    return matchesSearch
  })

  const handleRestore = async (songId: string) => {
    try {
      await restoreSong(songId)
    } catch (error) {
      toast.error('Error restoring song: ' + error)
      console.error('Error restoring song: ' + error)
    }
  }

  const handleRequestDelete = (songId: string) => {
    setSongIdToDelete(songId)
    setIsConfirmingDelete(true)
  }

  const handleDelete = async (songId: string) => {
    if (isDeleting) return

    setIsDeleting(true)
    setIsConfirmingDelete(false)

    try {
      await deleteSong(songId)
      setSongIdToDelete(null)
    } catch (error) {
      toast.error('Error deleting song: ' + error)
      console.error('Error deleting song: ' + error)
    } finally {
      setIsDeleting(false)
    }
  }

  const songToDelete = archivedSongs.find(song => song.id === songIdToDelete)

  const clearFilters = () => {
    setSearchQuery('')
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
          {archivedSongs.length === 0 ? (
            <div>No archived songs found</div>
          ) : filteredArchivedSongs?.length === 0 ? (
            <section className={styles.no_songs_container}>
              <p>No archived songs match your search.</p>

              <GlobalButton onClick={clearFilters}>Clear filters</GlobalButton>
            </section>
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
                  handleRequestDelete(song.id)
                }}
              />
            ))
          )}
        </div>
      </section>

      {isConfirmingDelete && (
        <ConfirmationModal
          title="Delete song"
          message={`Delete "${songToDelete?.title ?? 'this song'}"? This permanently deletes this song and all its lyrics, notes, and recordings. This cannot be undone.`}
          confirmLabel="Delete"
          cancelLabel="Cancel"
          isPending={isDeleting}
          onConfirm={() => handleDelete(songIdToDelete ?? '')}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
    </section>
  )
}

export default ArchivePage
