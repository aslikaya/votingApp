'use client';

import { Header } from '@/components/Header';
import { AdminPanel } from '@/components/AdminPanel';
import { EventFeed } from '@/components/EventFeed';

export default function AdminPage() {
  return (
    <div className="min-h-screen">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Admin Panel */}
          <div className="lg:col-span-2">
            <AdminPanel />
          </div>

          {/* Events Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <EventFeed />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
