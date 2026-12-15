import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useCreateUser, useUsers } from '../hooks/useUsers.js';
import { useUiStore } from '../store/ui.js';

function UserCard({ user, view }) {
  return (
    <Card className={view === 'list' ? 'flex items-center justify-between gap-4' : ''}>
      <div>
        <h2 className="text-lg font-semibold">
          <Link
            to={`/users/${user.id}`}
            className="hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            {user.name}
          </Link>
        </h2>
        <p className="text-muted">{user.email}</p>
        {view === 'list' && user.company?.name && (
          <p className="text-sm text-muted">{user.company.name}</p>
        )}
      </div>
      {view === 'grid' && user.company?.name && (
        <p className="mt-2 text-sm text-muted">{user.company.name}</p>
      )}
    </Card>
  );
}

export default function Users() {
  const { data: users = [], isPending, isError, error, refetch, isFetching } = useUsers();
  const createUser = useCreateUser();
  const view = useUiStore((s) => s.view);
  const search = useUiStore((s) => s.search);
  const setView = useUiStore((s) => s.setView);
  const setSearch = useUiStore((s) => s.setSearch);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q)
    );
  });

  const onSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail) return;
    createUser.mutate(
      { name: trimmedName, email: trimmedEmail },
      {
        onSuccess: () => {
          setName('');
          setEmail('');
        },
      },
    );
  };

  if (isPending) {
    return (
      <div className="space-y-4" aria-busy="true">
        <p role="status" className="text-muted">Loading users...</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-card border border-line bg-surface" />
          ))}
        </div>
      </div>
    );
  }
  if (isError) {
    return (
      <Card role="alert" className="space-y-3">
        <p className="font-medium text-red-600">Failed to load users: {error.message}</p>
        <Button onClick={() => refetch()}>Retry</Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Users</h1>
          <p className="text-muted">
            Server data via TanStack Query. View/search state via Zustand.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={view === 'grid' ? 'primary' : 'ghost'}
            onClick={() => setView('grid')}
            aria-pressed={view === 'grid'}
          >
            Grid
          </Button>
          <Button
            variant={view === 'list' ? 'primary' : 'ghost'}
            onClick={() => setView('list')}
            aria-pressed={view === 'list'}
          >
            List
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex-1 min-w-[220px]">
          <span className="sr-only">Search users</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or username..."
            className="w-full rounded-card border border-line bg-surface px-3 py-2 text-fg placeholder:text-muted focus-visible:outline-2 focus-visible:outline-primary"
          />
        </label>
        <Button variant="ghost" onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? 'Refreshing...' : 'Refetch'}
        </Button>
        {isFetching && <small className="text-muted">Refreshing.</small>}
      </div>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Add user</h2>
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <label className="grid gap-1">
            <span className="text-sm text-muted">Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Doe"
              className="rounded-card border border-line bg-bg px-3 py-2 focus-visible:outline-2 focus-visible:outline-primary"
              required
            />
          </label>
          <label className="grid gap-1">
            <span className="text-sm text-muted">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@example.com"
              className="rounded-card border border-line bg-bg px-3 py-2 focus-visible:outline-2 focus-visible:outline-primary"
              required
            />
          </label>
          <div className="flex items-end">
            <Button type="submit" disabled={createUser.isPending} className="w-full sm:w-auto">
              {createUser.isPending ? 'Adding...' : 'Add user'}
            </Button>
          </div>
        </form>
        {createUser.isError && (
          <p className="mt-3 text-sm text-red-600" role="alert">
            Could not create user: {createUser.error.message}
          </p>
        )}
        {createUser.isSuccess && !createUser.isPending && (
          <p className="mt-3 text-sm text-green-600">User added to the local Query cache.</p>
        )}
      </Card>

      {filtered.length === 0 ? (
        <p className="text-muted">No users match "{search}".</p>
      ) : (
        <ul className={view === 'grid' ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'grid gap-3'}>
          {filtered.map((u) => (
            <li key={u.id}>
              <UserCard user={u} view={view} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
