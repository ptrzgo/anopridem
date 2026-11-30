import './styles/base.css';
import './styles/landing.css';
import './styles/admin.css';
import './styles/themes.css';

import { defineRoutes, startRouter } from './router.js';
import { landingPage } from './pages/landing.js';
import { loginPage } from './pages/login.js';
import { dashboardPage } from './pages/dashboard.js';
import { editorPage } from './pages/editor.js';
import { weddingPage, demoPage } from './pages/wedding.js';

defineRoutes([
  ['/', landingPage],
  ['/prihlasenie', loginPage],
  ['/admin', dashboardPage],
  ['/admin/:id', editorPage],
  ['/demo/:theme', demoPage],
  ['/:slug', weddingPage],
]);

startRouter();
