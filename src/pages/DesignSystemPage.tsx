import { Palette } from 'lucide-react';
import {
  PageHeader,
  StatusTag,
  Tabs,
  ThemeToggle,
} from '@/components/ui';
import { ComponentShowcase } from './design-system/ComponentShowcase';
import { FoundationsSection } from './design-system/FoundationsSection';

export function DesignSystemPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[
          { label: 'Workspace', to: '/' },
          { label: 'Design System' },
        ]}
        eyebrow="System reference · Warm Editorial & Obsidian"
        title="Design System"
        subtitle="Warm Editorial Studio (light) and Studio Obsidian (dark) foundations, token reference, and the eight reusable component families powering the workspace."
        actions={
          <>
            <StatusTag tone="accent" icon={<Palette className="h-3 w-3" />}>
              8 families
            </StatusTag>
            <ThemeToggle compact />
          </>
        }
      />

      <Tabs
        ariaLabel="Design System sections"
        variant="underline"
        defaultValue="all"
        items={[
          {
            id: 'all',
            label: 'All documentation',
            content: (
              <div className="space-y-8">
                <FoundationsSection />
                <div className="border-t border-border pt-6">
                  <p className="text-[11px] font-medium tracking-[0.08em] text-text-muted uppercase">
                    Component library
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-normal text-text-primary">
                    Eight reusable component families
                  </h2>
                  <p className="mt-1 mb-5 text-[13px] text-text-secondary">
                    Every component below is actively imported and rendered across Home, Projects, Clients, Meeting Prep, Finance, Hiring, and Sales.
                  </p>
                  <ComponentShowcase />
                </div>
              </div>
            ),
          },
          {
            id: 'foundations',
            label: 'Foundations & tokens',
            content: <FoundationsSection />,
          },
          {
            id: 'components',
            label: 'Components',
            count: 8,
            content: <ComponentShowcase />,
          },
        ]}
      />
    </div>
  );
}
