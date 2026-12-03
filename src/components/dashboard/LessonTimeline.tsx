import type { ReactNode } from 'react'
import MeetingRoomRoundedIcon from '@mui/icons-material/MeetingRoomRounded'
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded'
import PersonRoundedIcon from '@mui/icons-material/PersonRounded'
import type { Lesson } from '../../types'
import { lessonGroupNames, lessonTypeLabel } from '../../utils/lessons'
import { getPeriod, periodStatus, type LessonTimeStatus } from '../../utils/periods'
import Badge from '../ui/Badge'
import { subjectColor } from './styles'

const STATUS_BADGE: Record<LessonTimeStatus, ReactNode> = {
  live: <Badge tone="success" dot className="animate-pulse">Hozir</Badge>,
  upcoming: <Badge tone="info">Kutilmoqda</Badge>,
  done: <Badge tone="neutral">Tugadi</Badge>,
}

export default function LessonTimeline({
  lessons,
  now,
  showTeacher = false,
  showGroups = true,
  renderAction,
}: {
  lessons: Lesson[]
  now: Date
  showTeacher?: boolean
  showGroups?: boolean
  renderAction?: (lesson: Lesson, status: LessonTimeStatus) => ReactNode
}) {
  return (
    <ol className="divide-y divide-slate-200">
      {lessons.map((lesson, index) => {
        const period = getPeriod(lesson.period)
        const status = periodStatus(lesson.period, now)
        const color = subjectColor(lesson.subject.color)
        return (
          <li key={lesson.id} className="grid grid-cols-[3.75rem_minmax(0,1fr)] items-start gap-3 py-3 animate-slide-up first:pt-0 last:pb-0 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-4" style={{ animationDelay: `${index * 50}ms` }}>
            <div className="flex flex-col rounded-control border-s-2 bg-surface-muted px-2 py-2 tabular-nums sm:px-3" style={{ borderInlineStartColor: status === 'done' ? 'var(--color-slate-300)' : color }}>
              <span className="text-sm font-semibold leading-tight text-slate-900">{period?.start}</span>
              <span className="mt-0.5 text-xs text-slate-500">{period?.end}</span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className={`break-words text-sm font-semibold ${status === 'done' ? 'text-slate-500' : 'text-slate-900'}`}>
                    {lesson.subject.name}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    {lesson.period}-para · {lessonTypeLabel(lesson.type)}
                  </p>
                </div>
                {STATUS_BADGE[status]}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MeetingRoomRoundedIcon sx={{ fontSize: 14 }} />
                  {lesson.room || 'Xona belgilanmagan'}
                </span>
                {showGroups && (
                  <span className="inline-flex min-w-0 items-center gap-1">
                    <GroupsRoundedIcon sx={{ fontSize: 14 }} />
                    <span className="truncate">{lessonGroupNames(lesson)}</span>
                  </span>
                )}
                {showTeacher && (
                  <span className="inline-flex min-w-0 items-center gap-1">
                    <PersonRoundedIcon sx={{ fontSize: 14 }} />
                    <span className="truncate">{lesson.teacher?.name || '—'}</span>
                  </span>
                )}
              </div>
              {renderAction && <div className="mt-3 empty:hidden">{renderAction(lesson, status)}</div>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
