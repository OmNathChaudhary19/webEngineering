import { Link, useParams } from 'react-router-dom';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useUser } from '../hooks/useUsers.js';

export default function UserDetail() {
  const { id } = useParams();
  const { data: user, isPending, isError, error, refetch, isFetching } = useUser(id);

  if (isPending) return <p role="status">Loading user...</p>;
  if (isError) {
    return (
      <Card role="alert" className="space-y-3">
        <p className="font-medium text-red-600">Failed to load user: {error.message}</p>
        <Button onClick={() => refetch()}>Retry</Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Link to="/users" className="text-primary hover:underline">
          &larr; Back to users
        </Link>
        {isFetching && <small className="text-muted">Refreshing.</small>}
      </div>

      <Card className="space-y-3">
        <div>
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="text-muted">@{user.username}</p>
        </div>
        <dl className="grid gap-2 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-medium text-muted">Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-muted">Phone</dt>
            <dd>{user.phone || '—'}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-muted">Website</dt>
            <dd>{user.website || '—'}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-muted">Company</dt>
            <dd>{user.company?.name || '—'}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm font-medium text-muted">Address</dt>
            <dd>
              {[user.address?.suite, user.address?.street, user.address?.city]
                .filter(Boolean)
                .join(', ') || '—'}
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
