import { useRef, useEffect, useState } from 'react'
import { useWavesurfer } from '@wavesurfer/react'
import { FaPlay, FaPause } from 'react-icons/fa'

import styles from './audio-bar-player.module.css'

interface AudioBarPlayerProps {
  audioBlob: Blob
  handleOnDurationChange: (duration: number) => void
}

export const AudioBarPlayer = ({ audioBlob, handleOnDurationChange }: AudioBarPlayerProps) => {
  const containerRef = useRef(null)
  const [error, setError] = useState<string | null>(null)
  const [retry, setRetry] = useState(0)

  // Initialize wavesurfer
  const { wavesurfer, isReady, isPlaying } = useWavesurfer({
    container: containerRef,
    height: 60,
    waveColor: '#596579', // Unplayed bar color
    progressColor: '#6746d8', // Moving progress bar color
    cursorColor: 'transparent', // Hides the vertical playhead line for a cleaner look
    barWidth: 5, // Turns the wave into vertical bars
    barMinHeight: 4, // Minimum height of the bars
    barHeight: 4, // Maximum height of the bars
    barGap: 2, // Space between bars
    barRadius: 4 // Rounded bar edges
  })

  // Convert the Blob to a browser-playable URL
  useEffect(() => {
    if (!audioBlob || !wavesurfer) return

    let cancelled = false

    const loadAudio = async () => {
      try {
        await wavesurfer.loadBlob(audioBlob)
        if (!cancelled) setError(null)
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to load recording: ', error)
          setError('Could not load this audio. Please try again.')
        }
      }
    }

    void loadAudio()

    return () => {
      cancelled = true
    }
  }, [audioBlob, wavesurfer, retry])

  const togglePlay = async () => {
    if (!wavesurfer) return
    try {
      await wavesurfer.playPause()
    } catch (error) {
      console.error('Could not play audio:', error)
      setError('Could not play this audio. Please try again.')
    }
  }

  useEffect(() => {
    if (!wavesurfer) return

    return wavesurfer.on('timeupdate', handleOnDurationChange)
  }, [wavesurfer, handleOnDurationChange])

  return (
    <div className={styles.audioBarPlayerContainer}>
      {error && (
        <div>
          <p role="alert">{error}</p>
          <button
            type="button"
            onClick={() => {
              setError(null)
              setRetry(value => value + 1)
            }}
          >
            Retry audio
          </button>
        </div>
      )}
      {/* WaveSurfer renders the bars inside this div */}
      <div ref={containerRef} className={styles.audioBarPlayerWaveSurferContainer} />

      <div className={styles.audioBarPlayerControlsSection}>
        <div className={styles.audioBarPlayerControls}>
          <button
            className={styles.audioBarPlayerControlsButton}
            onClick={togglePlay}
            disabled={!isReady || error !== null}
          >
            {!isPlaying ? <FaPlay /> : <FaPause />} {isPlaying ? 'Playing' : 'Play'}
          </button>
        </div>
      </div>
    </div>
  )
}
