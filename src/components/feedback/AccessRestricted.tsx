import { Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useRole } from '@/context/RoleContext';
import { Button, Card } from '@/components/ui';

interface AccessRestrictedProps {
  moduleName: string;
}

export function AccessRestricted({ moduleName }: AccessRestrictedProps) {
  const { roleConfig } = useRole();

  return (
    <div className="mx-auto max-w-xl py-16">
      <Card className="text-center">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-wait-client-border bg-wait-client-bg text-wait-client-fg">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="text-[11px] font-medium tracking-[0.08em] text-text-muted uppercase">
          Role-based access
        </p>
        <h1 className="mt-1 font-serif text-2xl font-normal text-text-primary">
          {moduleName} is restricted
        </h1>
        <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-text-secondary">
          Your current role (<strong>{roleConfig.label}</strong>) can access only{' '}
          <strong>Projects</strong> and <strong>Clients</strong>. Switch back to
          Studio Lead in the sidebar to view this module.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link to="/projects">
            <Button variant="primary">Go to Projects</Button>
          </Link>
          <Link to="/clients">
            <Button variant="secondary">Go to Clients</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
