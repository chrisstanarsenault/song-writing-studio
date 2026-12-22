import type { NotesDetails, ListQueryResult } from '#globals/types/global-types'

interface MobileNotesSectionProps {
  notesResult: ListQueryResult<NotesDetails>
}

export const MobileNotesSection = ({ notesResult }: MobileNotesSectionProps) => {
  return <div>MobileNotesSection {notesResult?.status === 'success' ? notesResult.items.length : 0} notes</div>
}
