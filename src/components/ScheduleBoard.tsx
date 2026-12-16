import type { Role } from '../types'
import AdminScheduleGrid from './AdminScheduleGrid'
import GroupScheduleGrid from './GroupScheduleGrid'
import PersonalScheduleWeek from './PersonalScheduleWeek'
import TeacherSchedule from './TeacherSchedule'
import { useParams } from 'react-router-dom'

export default function ScheduleBoard({ role }: { role: Role }) {
  const { view } = useParams()
  if (role === 'admin') return view === 'teachers' ? <AdminScheduleGrid /> : <GroupScheduleGrid />
  if (role === 'department_head' || role === 'scientific_department') return null
  if (role === 'teacher') return <TeacherSchedule />
  return <PersonalScheduleWeek role={role} />
}
