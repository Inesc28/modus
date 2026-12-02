import { Suspense, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../Header';
import Sidebar from '../Sidebar';
import { PageLoader } from '../ui/Spinner';
import MobileNav from './MobileNav';

export default function AppLayout() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="flex min-h-screen bg-modus-surface text-modus-text">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />

        <main className="flex-1 px-4 pb-28 pt-6 lg:px-8 lg:pb-10">
          <div className="mx-auto w-full max-w-[1200px]">
            <Suspense fallback={<PageLoader />}>
              <Outlet context={{ searchQuery }} />
            </Suspense>
          </div>
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
