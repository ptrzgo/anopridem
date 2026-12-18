import './base.js';
import './fonts.js';
import '@fontsource-variable/bodoni-moda';
import '@fontsource-variable/jost';
import './styles/base.css';
import './styles/landing.css';
import './styles/admin.css';
import './styles/themes.css';
import './styles/noir.css';
import './styles/terakota.css';
import './styles/riviera.css';
import './styles/boho.css';
import './styles/smaragd.css';
import './styles/artdeco.css';
import './styles/obalka.css';
import './styles/vitraz.css';
import './styles/opona.css';
import './styles/akvarel.css';
import './styles/popup.css';
import './styles/editor.css';

import { defineRoutes, startRouter } from './router.js';
import { landingPage } from './pages/landing.js';
import { loginPage } from './pages/login.js';
import { dashboardPage } from './pages/dashboard.js';
import { editorPage } from './pages/editor.js';
import { weddingPage, demoPage, previewPage } from './pages/wedding.js';
import { termsPage, privacyPage } from './pages/legal.js';

defineRoutes([
  ['/', landingPage],
  ['/prihlasenie', loginPage],
  ['/admin', dashboardPage],
  ['/admin/:id', editorPage],
  ['/podmienky', termsPage],
  ['/ochrana-udajov', privacyPage],
  ['/demo/:theme', demoPage],
  ['/nahlad', previewPage],
  ['/:slug', weddingPage],
]);

startRouter();
