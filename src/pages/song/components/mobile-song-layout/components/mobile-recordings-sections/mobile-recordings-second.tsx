import type { RecordingDetails, ListQueryResult } from '#globals/types/global-types'

interface MobileRecordingsSecondProps {
  recordingsResult: ListQueryResult<RecordingDetails>
}

export const MobileRecordingsSecond = ({ recordingsResult }: MobileRecordingsSecondProps) => {
  return (
    <div>
      MobileRecordingsSecond {recordingsResult?.status === 'success' ? recordingsResult.items.length : 0} recordings
    </div>
  )
}
