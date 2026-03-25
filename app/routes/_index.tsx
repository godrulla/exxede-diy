import { json, type MetaFunction } from '@remix-run/cloudflare';
import { ClientOnly } from 'remix-utils/client-only';
import { BaseChat } from '~/components/chat/BaseChat';
import { Chat } from '~/components/chat/Chat.client';
import { Header } from '~/components/header/Header';
import BackgroundRays from '~/components/ui/BackgroundRays';
import StarField from '~/components/ui/StarField';

export const meta: MetaFunction = () => {
  return [{ title: 'Exxede - Crea Lo que Quieras' }, { name: 'description', content: 'Plataforma de Desarrollo Web con IA para Hispanoamérica' }];
};

export const loader = () => json({});

/**
 * Landing page component for Exxede
 * Note: Settings functionality should ONLY be accessed through the sidebar menu.
 * Do not add settings button/panel to this landing page as it was intentionally removed
 * to keep the UI clean and consistent with the design system.
 */
export default function Index() {
  return (
    <div className="flex flex-col h-full w-full" style={{backgroundColor: 'var(--exxede-elements-bg-depth-1)', color: 'var(--exxede-elements-textPrimary)'}}>
      <BackgroundRays />
      <ClientOnly fallback={null}>
        {() => <StarField />}
      </ClientOnly>
      <Header />
      <ClientOnly fallback={<BaseChat />}>{() => <Chat />}</ClientOnly>
    </div>
  );
}
