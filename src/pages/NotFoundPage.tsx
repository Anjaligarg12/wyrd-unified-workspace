import { Link } from 'react-router-dom';
import { useRole } from '@/context/RoleContext';
import { Button, EmptyState } from '@/components/ui';

export function NotFoundPage() {
  const { roleConfig } = useRole();

  return (
    <div className="mx-auto max-w-xl py-16">
      <EmptyState
        title="Page not found"
        description="The workspace route you requested doesn’t exist or may have moved."
        action={
          <Link to={roleConfig.defaultRoute}>
            <Button variant="primary">Return to workspace</Button>
          </Link>
        }
      />
    </div>
  );
}
