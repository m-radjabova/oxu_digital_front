import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import PageHeading from '../../components/PageHeading'
import MentorshipSessions from '../../components/MentorshipSessions'

export default function ScientificMentorshipPage() {
  return <div className="mx-auto w-full min-w-0 max-w-[1500px] space-y-5 px-3 pb-10 text-slate-900 sm:px-4 lg:px-5">
    <PageHeading eyebrow="Ilmiy bo‘lim" title="Ustoz-shogird" description="Mashg‘ulotga ruxsat va yakuniy hisobotlarni ko‘rib chiqing." icon={<GroupsOutlinedIcon />} />
    <MentorshipSessions scientific />
  </div>
}
