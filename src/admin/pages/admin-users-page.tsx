import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Search, ShieldAlert, UserPlus } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { ConfirmationDialog } from '../../components/ui/confirmation-dialog'
import { FeedbackBanner } from '../../components/ui/feedback-banner'
import { Pagination } from '../../components/ui/pagination'
import { StatusBadge } from '../../components/ui/status-badge'
import { ModalFrame } from '../../components/ui/modal-frame'
import { useAuth } from '../../components/auth/use-auth'
import type {
  AccountStatus,
  AdminUser,
  PageResult,
  UserRole,
} from '../../lib/services/admin-types'
import { AdminPageHeader } from '../../components/admin/admin-page-header'
import { formatAdminDate, humanize } from '../admin-format'
import { useAdminRepository } from '../use-admin-repository'

type PendingConfirmation =
  | { kind: 'role'; user: AdminUser; role: UserRole }
  | { kind: 'status'; user: AdminUser; status: AccountStatus }
  | null

const inputClass = 'h-10 rounded-control border border-border-strong bg-background px-3 text-sm text-foreground'

export function AdminUsersPage() {
  const repository = useAdminRepository()
  const { user: currentUser } = useAuth()
  const [result, setResult] = useState<PageResult<AdminUser> | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [role, setRole] = useState<UserRole | ''>('')
  const [accountStatus, setAccountStatus] = useState<AccountStatus | ''>('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(false)
  const [confirmation, setConfirmation] = useState<PendingConfirmation>(null)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [deleteUser, setDeleteUser] = useState<AdminUser | null>(null)
  const [deleteConfirmation, setDeleteConfirmation] = useState('')
  const [notice, setNotice] = useState<{ tone: 'error' | 'success'; message: string } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setResult(await repository.listUsers({
        ...(search ? { search } : {}),
        ...(role ? { role } : {}),
        ...(accountStatus ? { accountStatus } : {}),
        page,
        pageSize: 10,
      }))
    } catch (caught) {
      setNotice({ tone: 'error', message: caught instanceof Error ? caught.message : 'Unable to load users.' })
    } finally {
      setLoading(false)
    }
  }, [accountStatus, page, repository, role, search])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function applyConfirmation() {
    if (!confirmation) return
    setPending(true)
    setNotice(null)
    try {
      if (confirmation.kind === 'role') {
        await repository.setUserRole(confirmation.user.id, confirmation.role)
        setNotice({ tone: 'success', message: `${confirmation.user.fullName}'s role is now ${confirmation.role}.` })
      } else {
        await repository.setUserAccountStatus(confirmation.user.id, confirmation.status)
        setNotice({ tone: 'success', message: `${confirmation.user.fullName} is now ${confirmation.status}.` })
      }
      setConfirmation(null)
      await load()
    } catch (caught) {
      setNotice({ tone: 'error', message: caught instanceof Error ? caught.message : 'The change could not be saved.' })
    } finally {
      setPending(false)
    }
  }

  async function permanentlyDelete() {
    if (!deleteUser) return
    setPending(true)
    setNotice(null)
    try {
      await repository.deleteUser(deleteUser.id, deleteConfirmation)
      setNotice({ tone: 'success', message: `${deleteUser.email} was permanently deleted.` })
      setDeleteUser(null)
      setDeleteConfirmation('')
      await load()
    } catch (caught) {
      setNotice({ tone: 'error', message: caught instanceof Error ? caught.message : 'The user could not be deleted.' })
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <AdminPageHeader
        actions={<Button onClick={() => setInviteOpen(true)}><UserPlus aria-hidden="true" className="size-4" /> Invite user</Button>}
        description="Find accounts by name or email, inspect access, and manage role or suspension state."
        eyebrow="Access control"
        title="Users"
      />

      {notice && <FeedbackBanner className="mb-4" tone={notice.tone}>{notice.message}</FeedbackBanner>}

      <Card className="mb-4 p-3 sm:p-4">
        <form className="grid gap-3 lg:grid-cols-[minmax(14rem,1fr)_11rem_11rem_auto]" onSubmit={(event) => {
          event.preventDefault()
          setPage(1)
          setSearch(searchInput.trim())
        }}>
          <label className="relative">
            <span className="sr-only">Search users by name or email</span>
            <Search aria-hidden="true" className="absolute left-3 top-3 size-4 text-subtle" />
            <input className={`${inputClass} w-full pl-9`} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search name or email" type="search" value={searchInput} />
          </label>
          <select aria-label="Filter users by role" className={inputClass} onChange={(event) => { setPage(1); setRole(event.target.value as UserRole | '') }} value={role}>
            <option value="">All roles</option>
            <option value="student">Student</option>
            <option value="instructor">Instructor</option>
            <option value="admin">Administrator</option>
          </select>
          <select aria-label="Filter users by account status" className={inputClass} onChange={(event) => { setPage(1); setAccountStatus(event.target.value as AccountStatus | '') }} value={accountStatus}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
          <Button disabled={loading} type="submit" variant="secondary">{loading ? 'Searching…' : 'Search'}</Button>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-border bg-card-secondary text-subtle">
              <tr>
                <th className="px-4 py-3 font-medium" scope="col">User</th>
                <th className="px-4 py-3 font-medium" scope="col">Role</th>
                <th className="px-4 py-3 font-medium" scope="col">Status</th>
                <th className="px-4 py-3 font-medium" scope="col">Enrollments</th>
                <th className="px-4 py-3 font-medium" scope="col">Last sign-in</th>
                <th className="px-4 py-3 text-right font-medium" scope="col">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result?.items.map((user) => <UserTableRow currentUserId={currentUser?.id} key={user.id} onConfirm={setConfirmation} onDelete={setDeleteUser} user={user} />)}
            </tbody>
          </table>
        </div>
        <div className="divide-y divide-border md:hidden">
          {result?.items.map((user) => <UserCard currentUserId={currentUser?.id} key={user.id} onConfirm={setConfirmation} onDelete={setDeleteUser} user={user} />)}
        </div>
        {!loading && result?.items.length === 0 && <p className="px-4 py-10 text-center text-sm text-muted">No users match these filters.</p>}
        {result && <Pagination onPageChange={setPage} page={result.page} pageSize={result.pageSize} total={result.total} />}
      </Card>

      {inviteOpen && <InviteUserDialog onClose={() => setInviteOpen(false)} onInvited={async (message) => { setInviteOpen(false); setNotice({ tone: 'success', message }); await load() }} repository={repository} />}
      <ConfirmationDialog
        confirmLabel={confirmation?.kind === 'status' && confirmation.status === 'suspended' ? 'Suspend account' : 'Confirm change'}
        description={confirmation?.kind === 'role'
          ? `Change ${confirmation.user.fullName}'s role from ${confirmation.user.role} to ${confirmation.role}? This changes their privileges immediately.`
          : confirmation ? `${humanize(confirmation.status)} ${confirmation.user.fullName}'s account and authentication access?` : ''}
        destructive={confirmation?.kind === 'status' && confirmation.status === 'suspended'}
        onCancel={() => setConfirmation(null)}
        onConfirm={() => void applyConfirmation()}
        open={Boolean(confirmation)}
        pending={pending}
        title={confirmation?.kind === 'role' ? 'Confirm privilege change' : 'Confirm account status'}
      />

      {deleteUser && (
        <ModalFrame className="border-error/40" label={`Permanently delete ${deleteUser.email}`} onClose={() => { setDeleteUser(null); setDeleteConfirmation('') }} pending={pending} role="alertdialog">
            <ShieldAlert aria-hidden="true" className="size-6 text-error" />
            <h2 className="mt-3 text-lg font-semibold">Permanently delete user</h2>
            <p className="mt-2 text-sm leading-6 text-muted">This removes the Auth user and cascades their profile, enrollments, progress, and submissions. Prefer suspension. To continue, type <strong className="break-all text-foreground">DELETE {deleteUser.id}</strong>.</p>
            <label className="mt-4 block text-xs font-semibold" htmlFor="delete-user-confirmation">Confirmation</label>
            <input autoComplete="off" className={`${inputClass} mt-2 w-full`} id="delete-user-confirmation" onChange={(event) => setDeleteConfirmation(event.target.value)} value={deleteConfirmation} />
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button disabled={pending} onClick={() => { setDeleteUser(null); setDeleteConfirmation('') }} variant="ghost">Cancel</Button>
              <Button className="border-error/40 bg-error text-white" disabled={pending || deleteConfirmation !== `DELETE ${deleteUser.id}`} onClick={() => void permanentlyDelete()}>{pending ? 'Deleting…' : 'Permanently delete'}</Button>
            </div>
        </ModalFrame>
      )}
    </>
  )
}

function UserTableRow({ currentUserId, onConfirm, onDelete, user }: { currentUserId: string | undefined; onConfirm: (value: PendingConfirmation) => void; onDelete: (user: AdminUser) => void; user: AdminUser }) {
  return (
    <tr className="align-top">
      <td className="px-4 py-3"><p className="font-semibold text-foreground">{user.fullName}</p><p className="mt-0.5 text-muted">{user.email}</p></td>
      <td className="px-4 py-3"><RoleSelect disabled={user.id === currentUserId} onConfirm={onConfirm} user={user} /></td>
      <td className="px-4 py-3"><StatusBadge accent={user.accountStatus === 'active' ? 'success' : 'warning'}>{humanize(user.accountStatus)}</StatusBadge></td>
      <td className="max-w-64 px-4 py-3 text-muted">{user.enrollments.length ? user.enrollments.map((item) => `${item.courseTitle} (${item.status})`).join(', ') : 'None'}</td>
      <td className="whitespace-nowrap px-4 py-3 text-muted">{formatAdminDate(user.lastSignInAt)}</td>
      <td className="px-4 py-3"><UserActions disabled={user.id === currentUserId} onConfirm={onConfirm} onDelete={onDelete} user={user} /></td>
    </tr>
  )
}

function UserCard({ currentUserId, onConfirm, onDelete, user }: { currentUserId: string | undefined; onConfirm: (value: PendingConfirmation) => void; onDelete: (user: AdminUser) => void; user: AdminUser }) {
  return (
    <article className="p-4">
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="truncate text-sm font-semibold">{user.fullName}</h2><p className="mt-0.5 truncate text-xs text-muted">{user.email}</p></div><StatusBadge accent={user.accountStatus === 'active' ? 'success' : 'warning'}>{humanize(user.accountStatus)}</StatusBadge></div>
      <div className="mt-4"><RoleSelect disabled={user.id === currentUserId} onConfirm={onConfirm} user={user} /></div>
      <p className="mt-3 text-xs leading-5 text-muted">{user.enrollments.length ? user.enrollments.map((item) => `${item.courseTitle} · ${item.status}`).join(' · ') : 'No course enrollments'}</p>
      <div className="mt-4"><UserActions disabled={user.id === currentUserId} onConfirm={onConfirm} onDelete={onDelete} user={user} /></div>
    </article>
  )
}

function RoleSelect({ disabled = false, onConfirm, user }: { disabled?: boolean; onConfirm: (value: PendingConfirmation) => void; user: AdminUser }) {
  return (
    <select aria-label={`Role for ${user.fullName}`} className="h-8 rounded-control border border-border bg-background px-2 text-xs disabled:cursor-not-allowed disabled:opacity-60" disabled={disabled} onChange={(event) => onConfirm({ kind: 'role', user, role: event.target.value as UserRole })} title={disabled ? 'You cannot change your own administrator role.' : undefined} value={user.role}>
      <option value="student">Student</option><option value="instructor">Instructor</option><option value="admin">Administrator</option>
    </select>
  )
}

function UserActions({ disabled = false, onConfirm, onDelete, user }: { disabled?: boolean; onConfirm: (value: PendingConfirmation) => void; onDelete: (user: AdminUser) => void; user: AdminUser }) {
  return (
    <div className="flex flex-wrap justify-end gap-1">
      <Button disabled={disabled} onClick={() => onConfirm({ kind: 'status', user, status: user.accountStatus === 'active' ? 'suspended' : 'active' })} size="sm" title={disabled ? 'You cannot change your own administrator status.' : undefined} variant="ghost">{user.accountStatus === 'active' ? 'Suspend' : 'Reactivate'}</Button>
      <Button className="text-error" disabled={disabled} onClick={() => onDelete(user)} size="sm" title={disabled ? 'You cannot delete your own administrator account.' : undefined} variant="ghost">Delete</Button>
    </div>
  )
}

function InviteUserDialog({ onClose, onInvited, repository }: { onClose: () => void; onInvited: (message: string) => Promise<void>; repository: ReturnType<typeof useAdminRepository> }) {
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  async function submit(event: FormEvent) {
    event.preventDefault(); setPending(true); setError(null)
    try {
      await repository.inviteUser({ email, fullName })
      await onInvited(`Invitation sent to ${email}.`)
      setEmail(''); setFullName('')
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to invite this user.') }
    finally { setPending(false) }
  }

  return (
    <ModalFrame label="Invite user" onClose={onClose} pending={pending}>
      <form aria-label="Invite user" onSubmit={(event) => void submit(event)}>
        <h2 className="text-lg font-semibold">Invite user</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Send a secure Supabase invitation. New accounts always begin as students.</p>
        <label className="mt-4 block text-xs font-semibold" htmlFor="invite-full-name">Full name</label>
        <input autoComplete="name" className={`${inputClass} mt-2 w-full`} id="invite-full-name" maxLength={100} onChange={(event) => setFullName(event.target.value)} required value={fullName} />
        <label className="mt-4 block text-xs font-semibold" htmlFor="invite-email">Email address</label>
        <input autoComplete="email" className={`${inputClass} mt-2 w-full`} id="invite-email" maxLength={254} onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
        {error && <FeedbackBanner className="mt-4" tone="error">{error}</FeedbackBanner>}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button disabled={pending} onClick={onClose} variant="ghost">Cancel</Button><Button disabled={pending} type="submit">{pending ? 'Sending…' : 'Send invitation'}</Button></div>
      </form>
    </ModalFrame>
  )
}
