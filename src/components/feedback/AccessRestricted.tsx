import { Lock, UserCog } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useRole } from '@/context/RoleContext';
import { getAccessibleModules } from '@/utils/permissions';
import { Alert, Button, Card } from '@/components/ui';

interface AccessRestrictedProps {
  moduleName: string;
}

export function AccessRestricted({ moduleName }: AccessRestrictedProps) {
  const { role, roleConfig, setRole } = useRole();
  const allowedModules = getAccessibleModules(role);

  return (
    <div className="mx-auto max-w-xl py-16">
      <Card className="space-y-4 text-center" role="region" aria-labelledby="restricted-heading">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-wait-client-border bg-wait-client-bg text-wait-client-fg">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-[11px] font-medium tracking-[0.08em] text-text-muted uppercase">
            Access restricted · Frontend permission demo
          </p>
          <h1 id="restricted-heading" className="mt-1 font-serif text-2xl font-normal text-text-primary">
            {moduleName} is restricted
          </h1>
        </div>
        <Alert tone="accent" className="text-left">
          Your current demo role (<strong>{roleConfig.label}</strong>) can access{' '}
          <strong>{allowedModules.map((m) => m.label).join(', ')}</strong> only.
          This is a frontend-only permission demonstration — not server-side authorization.
        </Alert>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <Link to="/">
            <Button variant="primary">Go to Home</Button>
          </Link>
          <Link to="/projects">
            <Button variant="secondary">Projects</Button>
          </Link>
          <Link to="/clients">
            <Button variant="secondary">Clients</Button>
          </Link>
          <Button
            variant="ghost"
            leftIcon={<UserCog className="h-3.5 w-3.5" />}
            onClick={() => setRole('admin')}
          >
            Switch to Admin (demo)
          </Button>
        </div>
      </Card>
    </div>
  );
}
