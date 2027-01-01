import { useLocation, useNavigate } from 'react-router-dom';
import { FileText, MessageSquare, Smartphone } from 'lucide-react';
import { PageHeader, Tabs, TabsContent, TabsList, TabsTrigger } from '@sakura/ui';
import { InboxTab } from '../components/inbox-tab';
import { SessionsTab } from '../components/sessions-tab';
import { TemplatesTab } from '../components/templates-tab';

type WaTab = 'sessions' | 'inbox' | 'templates';

function resolveTabFromPath(pathname: string): WaTab {
  if (pathname.endsWith('/inbox')) return 'inbox';
  if (pathname.endsWith('/templates')) return 'templates';
  return 'sessions';
}

export function WhatsappPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeTab = resolveTabFromPath(location.pathname);

  const handleTabChange = (next: string) => {
    const tab = next as WaTab;
    navigate(`/whatsapp/${tab}`, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="WhatsApp & Komunikasi (WAHA Core)"
        description="Kelola sesi WhatsApp per cabang, tautkan perangkat via QR/Pairing Code, kotak masuk dua arah real-time, template pesan, dan kesiapan OTP Portal Orang Tua."
      />

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="w-full max-w-lg sm:grid sm:grid-cols-3">
          <TabsTrigger value="sessions" className="gap-1.5">
            <Smartphone className="h-4 w-4" />
            <span>Koneksi &amp; Sesi</span>
          </TabsTrigger>
          <TabsTrigger value="inbox" className="gap-1.5">
            <MessageSquare className="h-4 w-4" />
            <span>Kotak Masuk</span>
          </TabsTrigger>
          <TabsTrigger value="templates" className="gap-1.5">
            <FileText className="h-4 w-4" />
            <span>Template</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sessions" className="mt-6">
          <SessionsTab />
        </TabsContent>

        <TabsContent value="inbox" className="mt-6">
          <InboxTab />
        </TabsContent>

        <TabsContent value="templates" className="mt-6">
          <TemplatesTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
