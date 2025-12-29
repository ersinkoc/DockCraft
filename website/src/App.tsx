import { lazy, Suspense, memo } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar, Footer } from './components/layout';

// Eager load Home for fast initial render
import { Home } from './pages';

// Lazy load other pages for better performance
const Playground = lazy(() => import('./pages/Playground').then(m => ({ default: m.Playground })));
const Introduction = lazy(() => import('./pages/docs/Introduction').then(m => ({ default: m.Introduction })));
const Installation = lazy(() => import('./pages/docs/Installation').then(m => ({ default: m.Installation })));
const QuickStart = lazy(() => import('./pages/docs/QuickStart').then(m => ({ default: m.QuickStart })));
const Config = lazy(() => import('./pages/docs/Config').then(m => ({ default: m.Config })));
const Services = lazy(() => import('./pages/docs/Services').then(m => ({ default: m.Services })));
const Presets = lazy(() => import('./pages/docs/Presets').then(m => ({ default: m.Presets })));
const APIOverview = lazy(() => import('./pages/api/Overview').then(m => ({ default: m.APIOverview })));
const DockcraftFn = lazy(() => import('./pages/api/Dockcraft').then(m => ({ default: m.DockcraftFn })));
const CLIOverview = lazy(() => import('./pages/cli/Overview').then(m => ({ default: m.CLIOverview })));
const Init = lazy(() => import('./pages/cli/Init').then(m => ({ default: m.Init })));
const Generate = lazy(() => import('./pages/cli/Generate').then(m => ({ default: m.Generate })));

// Loading component
const PageLoader = memo(function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
        <span className="text-sm text-[var(--color-text-muted)]">Loading...</span>
      </div>
    </div>
  );
});

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-16">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Home */}
              <Route path="/" element={<Home />} />

              {/* Documentation */}
              <Route path="/docs" element={<Introduction />} />
              <Route path="/docs/installation" element={<Installation />} />
              <Route path="/docs/quick-start" element={<QuickStart />} />
              <Route path="/docs/config" element={<Config />} />
              <Route path="/docs/services" element={<Services />} />
              <Route path="/docs/presets" element={<Presets />} />
              <Route path="/docs/output" element={<Config />} />
              <Route path="/docs/ports" element={<Config />} />
              <Route path="/docs/plugins" element={<Config />} />
              <Route path="/docs/custom-services" element={<Services />} />

              {/* API */}
              <Route path="/api" element={<APIOverview />} />
              <Route path="/api/dockcraft" element={<DockcraftFn />} />
              <Route path="/api/define-config" element={<APIOverview />} />
              <Route path="/api/services" element={<APIOverview />} />
              <Route path="/api/presets" element={<APIOverview />} />
              <Route path="/api/ports" element={<APIOverview />} />
              <Route path="/api/types" element={<APIOverview />} />

              {/* CLI */}
              <Route path="/cli" element={<CLIOverview />} />
              <Route path="/cli/init" element={<Init />} />
              <Route path="/cli/generate" element={<Generate />} />
              <Route path="/cli/ports" element={<CLIOverview />} />
              <Route path="/cli/presets" element={<CLIOverview />} />

              {/* Playground */}
              <Route path="/playground" element={<Playground />} />

              {/* Fallback */}
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
