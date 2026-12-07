import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { toast } from 'react-toastify'

import { songsTable, songTagsTable, songStatusesTable, recordingDetailsTable } from '#lib/db.ts'
import { createBackup, restoreBackup } from '#features/backups/backups-data'
import { downloadFile } from '#utils/download-file'

import type { Song, SongTag, SongStatus } from '#globals/types/global-types.tsx'

import Header from '#globals/components/header/header.tsx'
import { GlobalButton } from '#globals/components/global-button/global-button.tsx'
import { UploadBackupModal } from '#pages/library/components/upload-backup-modal/upload-backup-modal.tsx'

import styles from './library-page.module.css'

const LibraryPage = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedTag, setSelectedTag] = useState('all')
  const [isUploadBackupModalOpen, setIsUploadBackupModalOpen] = useState<boolean | null>(null)
  const [isExporting, setIsExporting] = useState<boolean>(false)

  const navigate = useNavigate()

  const songs = useLiveQuery(async () => {
    const songsList = await songsTable.toArray()
    return songsList.filter((song: Song) => song.archivedAt === null)
  }, [])

  const tags = useLiveQuery(async () => {
    const tagList = await songTagsTable.toArray()
    return tagList.map((tag: SongTag) => tag)
  }, [])

  const statuses = useLiveQuery(async () => {
    const statusList = await songStatusesTable.toArray()
    return statusList.map((status: SongStatus) => status)
  }, [])

  const recordings = useLiveQuery(() => recordingDetailsTable.toArray(), [])

  const takesBySong = new Map<string, number>()

  for (const recording of recordings ?? []) {
    const count = takesBySong.get(recording.songId) ?? 0
    takesBySong.set(recording.songId, count + 1)
  }

  const newSongClick = () => {
    createNewSong()
  }

  const createNewSong = async () => {
    const songId: string = crypto.randomUUID()

    const newSong: Song = {
      id: songId,
      title: 'Untitled song',
      sections: [],
      status: 'Idea',
      tags: [],
      lastEdited: new Date().toISOString(),
      takes: 0,
      songKey: null,
      bpm: null,
      tuning: null,
      createdAt: new Date().toISOString(),
      notes: null,
      archivedAt: null
    }

    try {
      await songsTable.add(newSong)

      navigate(`/song/${newSong.id}`)
    } catch (error) {
      toast.error('Error adding song: ' + error)
      console.error('Error adding song: ' + error)
      throw error
    }
  }

  const handleStatusChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedStatus(event.target.value)
  }

  const handleTagChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedTag(event.target.value)
  }

  if (!songs || !statuses || !tags) {
    return (
      <div>
        <div>Loading your library...</div>
      </div>
    )
  }

  const filteredSongs = songs?.filter(song => {
    const matchesSearch = song.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
    const matchesStatus = selectedStatus === 'all' || song.status === selectedStatus
    const matchesTags = selectedTag === 'all' || song.tags.includes(selectedTag)

    return matchesSearch && matchesStatus && matchesTags
  })

  const handleBackup = async () => {
    if (isExporting) return

    setIsExporting(true)

    try {
      const { blob, filename } = await createBackup()
      downloadFile(blob, filename)
    } catch (error) {
      console.error('Error exporting backup: ' + error)
      toast.error('Could not export backup. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleRestore = async (file: File): Promise<void> => {
    await restoreBackup(file)
    setIsUploadBackupModalOpen(false)
  }

  const openUploadBackupModal = () => {
    setIsUploadBackupModalOpen(true)
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedStatus('all')
    setSelectedTag('all')
  }

  return (
    <div className={styles.background}>
      <Header title="Song Library" description="Your songs, words and melodies, together." />

      <section className={styles.grid_container}>
        <section className={styles.search_container}>
          <input
            type="text"
            placeholder="Search songs..."
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
          />

          <select
            id="status-select"
            name="status"
            aria-label="Status"
            onChange={handleStatusChange}
            value={selectedStatus}
          >
            <option value="all">All statuses</option>
            {statuses.map(status => (
              <option key={status.id} value={status.name}>
                {status.name}
              </option>
            ))}
          </select>

          <select id="tags-select" name="tags" aria-label="Tags" onChange={handleTagChange} value={selectedTag}>
            <option value="all">All tags</option>
            {tags.map(tag => (
              <option key={tag.id} value={tag.name}>
                {tag.name}
              </option>
            ))}
          </select>
        </section>

        <section className={styles.stats_container}>
          <div className={styles.stats_item}>
            <h4>Total songs</h4>
            <p>{songs.length}</p>
          </div>

          <div className={styles.stats_item}>
            <h4>In progress</h4>
            <p>{songs.filter(song => song.status === 'In progress').length}</p>
          </div>

          <div className={styles.stats_item}>
            <h4>Completed</h4>
            <p>{songs.filter(song => song.status === 'Completed').length}</p>
          </div>
        </section>

        <section className={styles.content_container}>
          <section className={styles.content}>
            {songs.length === 0 ? (
              <section className={styles.no_songs_container}>
                <h4>No songs found</h4>
                <p>Create a new song to get started.</p>

                <GlobalButton variant="primary" onClick={newSongClick}>
                  Create new song
                </GlobalButton>
              </section>
            ) : filteredSongs?.length === 0 ? (
              <section className={styles.no_songs_container}>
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

                  <tbody className={styles.content_table_body}>
                    {filteredSongs?.map(song => {
                      return (
                        <tr key={song.id} className={styles.content_table_row}>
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

                <GlobalButton variant="primary" onClick={newSongClick}>
                  Create new song
                </GlobalButton>
              </>
            )}
          </section>

          <section className={styles.backup_container}>
            <h4>Your library, safe</h4>
            <p>Keep a complete copy of your lyrics, notes and audio.</p>

            <GlobalButton onClick={handleBackup} disabled={isExporting}>
              Export backup
            </GlobalButton>

            <GlobalButton variant="secondary" onClick={openUploadBackupModal}>
              Import backup
            </GlobalButton>
          </section>
        </section>
      </section>

      {isUploadBackupModalOpen && (
        <UploadBackupModal onClose={() => setIsUploadBackupModalOpen(false)} onUpload={handleRestore} />
      )}
    </div>
  )
}

export default LibraryPage
