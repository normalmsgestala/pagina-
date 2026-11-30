import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import BlogPage from './BlogPage.tsx';
import PanelPage from './PanelPage.tsx';
import './index.css';
import { loadSavedDesign } from './lib/design';

loadSavedDesign();

import PodcastPage from './PodcastPage.tsx';
import ModulosApp from './modulos/ModulosApp.tsx';
import CalendarPage from './CalendarPage.tsx';
import LibraryPage from './LibraryPage.tsx';

const params = new URLSearchParams(window.location.search);
const path = window.location.pathname.replace(/\/$/, '');
const isPanel = path.endsWith('/panel') || params.get('panel') === '1';
const isArticles = path.endsWith('/blog') || params.get('articles') === '1' || params.get('blog') === '1';
const isModulos = path.endsWith('/modulos') || params.get('modulos') === '1';
const isPodcast = path.endsWith('/podcast') || params.get('podcast') === '1';
const isCalendar = path.endsWith('/calendario') || params.get('calendario') === '1';
const isLibrary = path.endsWith('/biblioteca') || params.get('biblioteca') === '1';
createRoot(document.getElementById('root')!).render(isModulos ? <ModulosApp /> : isCalendar ? <CalendarPage /> : isLibrary ? <LibraryPage /> : isPanel ? <PanelPage /> : isPodcast ? <PodcastPage /> : isArticles ? <BlogPage /> : <App />);
