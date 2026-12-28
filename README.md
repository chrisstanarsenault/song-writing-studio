# Songwriting Studio

A local-first songwriting workspace for keeping lyrics, melodies, chords, recordings, and song ideas together.

Move from a rough idea to a developed song without scattering your work across voice memos, notes apps, and separate documents. Organize songs, rearrange lyric sections, record takes, and attach notes and audio to either a whole song or an individual section.

![Songwriting Studio desktop song library](docs/screenshots/desktop-lib.png)

## Project status

**V1 feature development is complete.** The app includes desktop and mobile layouts. The current focus is release validation, backup recovery checks, and deployment before a wider launch.

This is also a hands-on project for refreshing and deepening React, TypeScript, CSS, application architecture, and testing skills. Development favors straightforward patterns and useful workflows before introducing more complex abstractions.

## V1 features

- **Song library:** title search, status and tag filters, recording counts, and desktop summary statistics.
- **Song details:** edit titles, tags, status, key, BPM, and tuning.
- **Lyrics and chords:** create, edit, reorder, and delete lyric sections, with ordered chord progressions that allow repeated chords.
- **Recordings:** capture microphone audio, preview takes, play and seek through waveforms, rename recordings, and delete them.
- **Notes:** create, edit, and delete notes for a whole song or a specific section.
- **Section context:** filter recordings and notes by section; the mobile workspace shares the selection between its Recordings and Notes tabs.
- **Archive:** archive songs with their contents, search the archive, restore songs, or permanently delete them and their attachments.
- **Backups:** export the workspace, including audio and archived songs, to a JSON file and import a compatible backup.
- **Responsive interface:** desktop sidebar navigation, mobile header and bottom navigation, mobile library cards, and a tabbed mobile song workspace.
- **Shared interactions:** accessible dialogs, confirmation flows for destructive actions and unsaved modal changes, loading and empty states, and failure notifications.

The app runs without an account or backend. Saving forms writes changes to the local database; there is no cloud sync.

## Screenshots

### Desktop song workspace

Lyrics and chord sections alongside recordings and waveform playback:

![Desktop song workspace with recordings](docs/screenshots/desktop-song-recordings.png)

Song and section notes:

![Desktop song workspace with notes](docs/screenshots/desktop-song-notes.png)

### Mobile workspace

Library and lyric sections:

<p>
  <img src="docs/screenshots/mobile-lib.png" alt="Mobile song library" width="240" />
  <img src="docs/screenshots/mobile-song-lyrics.png" alt="Mobile song workspace showing lyric sections and chords" width="240" />
</p>

Recordings and notes:

<p>
  <img src="docs/screenshots/mobile-song-recordings.png" alt="Mobile song workspace showing recordings" width="240" />
  <img src="docs/screenshots/mobile-song-notes.png" alt="Mobile song workspace showing notes" width="240" />
</p>

## Getting started

Use a recent Node.js release compatible with the installed Vite version. Node.js **22.19.0** has been used to verify this project.

From the project root:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No API credentials or environment variables are required for the current app.

Microphone capture requires browser permission and a secure context. Localhost works during development; deployed versions need HTTPS. Opening an HTTP development server through your computer's LAN address on a phone may not provide microphone access.

### Development commands

```sh
# Start the development server
npm run dev

# Type-check and create a production build
npm run build

# Serve the production build locally, after building
npm run preview

# Run ESLint
npm run lint

# Run all tests once
npx vitest run

# Run tests in watch mode
npx vitest

# Check formatting
npx prettier . --check
```

`npm run build` writes the production app to `dist/`. Configure your host to serve `index.html` for application routes such as `/song/:songId`, so directly opening or refreshing those URLs works.

## Data storage and backups

Songs, lyric sections, notes, recording metadata, and audio are stored in **IndexedDB**, through Dexie. They are not stored in localStorage or automatically uploaded to a server.

Data belongs to the browser profile and origin where the app is opened. Another browser, device, hostname, or protocol has a separate workspace. Moving from a preview URL to a custom domain therefore requires exporting and importing your data.

Local persistence is not a backup. Clearing site data, removing a browser profile, or browser storage eviction can remove work. Export backups regularly and keep them outside the browser.

### Export and restore

1. Open **Data & Storage** and choose **Export complete backup**.
2. Keep the downloaded JSON file somewhere safe. The export includes recording audio; it is not just song metadata.
3. To transfer or restore a workspace, open **Data & Storage** in the destination browser and choose **Import a backup**.
4. Select a compatible backup and confirm **Replace workspace**. Restore replaces the current workspace; export it first if you want to keep a copy.

Desktop users can also access backup actions from the library. Export files contain your songwriting material and audio; treat them as private files.

Restore uses `dexie-export-import` to read the backup into a temporary database. It validates records and song/section/audio relationships before replacing the live workspace in one transaction. A failed restore leaves the current workspace unchanged. Repeated restores replace records rather than duplicating them; duplicate tag and status labels in an older export are consolidated. Restore supports database versions 6 and 7; older exports should be opened with a compatible app version first. Legacy Archived statuses are migrated to the separate archive field. Use a separate browser profile when checking recovery.

Deleting a lyric section permanently deletes its linked notes and recordings. Permanently deleting a song removes its sections, notes, recording metadata, and audio. Archiving preserves that material and can be reversed.

## Technology

- **React + TypeScript** for the interface and application models.
- **Vite** for development and production builds.
- **React Router in Data Mode** for navigation; reactive database reads currently use Dexie hooks in components.
- **Dexie + IndexedDB** for local persistence, and **dexie-export-import** for backups.
- **Native MediaRecorder API** for microphone capture.
- **WaveSurfer.js + @wavesurfer/react** for waveform visualization and playback.
- **CSS Modules** for component styling, with global resets, tokens, and typography.
- **Lucide React and React Icons** for icons, and **React Toastify** for notifications.
- **Vitest, React Testing Library, user-event, jest-dom, and fake-indexeddb** for tests.
- **ESLint and Prettier** for code quality and formatting.
- **npm** for package management.

## Project structure

```text
src/
  features/
    backups/               # Export and import helpers
    notes/                 # Note persistence helpers
    recordings/            # Recording metadata and audio persistence
    songs/                 # Song and lyric section persistence helpers
  globals/
    components/            # Shared buttons, headers, navigation, and modals
    types/                 # Shared TypeScript models
  lib/
    db.ts                  # Dexie schema, migrations, tables, and seed data
  pages/
    library/               # Search, filters, and desktop/mobile song lists
    song/
      components/          # Desktop/mobile layouts, lyrics, recordings, notes
    archive/               # Archived songs, restore, and permanent deletion
    storage/               # Data & Storage page and backup actions
  styles/                  # Global reset, design tokens, and base styles
  test/                    # Shared test setup
  utils/                   # Shared utilities and responsive hooks
  routes.tsx               # Route definitions
  App.tsx                  # Shared application shell
  main.tsx                 # React entry point and router setup
```

Tests are colocated with the code they cover. Import aliases such as `#features`, `#globals`, `#pages`, and `#lib` are configured in Vite and TypeScript.

## Data and component responsibilities

- Songs use string UUIDs and contain an ordered array of lyric sections. Each section has a stable ID, so reordering or renaming it preserves its identity.
- Notes and recordings reference a song through `songId` and optionally a lyric section through `sectionId`. A null section ID means the item belongs to the whole song.
- Recording metadata and audio live in separate tables, linked by recording ID. Audio Blobs are kept out of metadata records. Writes and related deletions use transactions where multiple records must change together.
- Pages coordinate data reads and shared actions. Layouts and feature containers manage their interactions and modal state. Modals handle input and microphone capture; persistence helpers handle database writes.
- UI callers handle failures and preserve form input for retry. Database helpers propagate errors to their callers.
- Schema changes use Dexie version upgrades and migrations when saved data must be preserved. Resetting a development database is appropriate only for disposable test data.

## Testing

The test environment uses jsdom. Shared setup initializes `fake-indexeddb` before database imports and supplies a `window.matchMedia` mock for responsive components.

Automated coverage includes shared components and navigation, note creation and updates, section deletion with attachments, recording transaction rollback, save-failure recovery, mobile section filtering and creation, keyboard tab navigation, deletion retries, and desktop section action IDs.

Browser and real-device checks are still needed for microphone permissions and capture, waveform playback and seeking, on-screen keyboard behavior, modal scrolling, backup downloads, and end-to-end restore. Automated tests do not replace these checks.

## Future direction

These are possible next phases, not committed release dates or guaranteed scope.

### Capture and workflow improvements

- Audio file uploads alongside microphone recordings.
- A dedicated quick-capture flow.
- Re-recording or replacing existing audio.
- More workspace preferences and organization tools.

### Deeper audio tools

- Looping, markers, and more capable playback controls.
- Performance improvements for larger libraries and longer recordings.
- Lightweight waveform data where useful.

### Optional connected features

- Accounts, cross-device sync, and remote backups.
- Collaboration if it fits the songwriting workflow.
- Optional AI assistance for developing ideas.

Connected features should build on a dependable local workspace. V1 does not include accounts, automatic cross-device sync, or cloud backups.
