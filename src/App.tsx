/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { INITIAL_CURRICULUM } from './data/defaultCurriculum';
import { api, isApprover, useSession } from './lib/api';
import { ResourcesSection } from './components/ResourcesSection';
import { LoginButton } from './components/LoginButton';
import { useDesign } from './lib/design';
import { Semester, ModuleItem, EmergentTechTeamVideo } from './types/curriculum';
import { SemesterView } from './components/SemesterView';
import { ModuleDetailView } from './components/ModuleDetailView';
import { EditModuleModal } from './components/EditModuleModal';
import { AddModuleModal } from './components/AddModuleModal';
import { CalendarSection } from './components/CalendarSection';
import { Leaf, Menu, X } from 'lucide-react';
import { HomePage } from './components/home/HomePage';
import { LegalLinks } from './legal/Aviso';

export default function App() {
  // El contenido de los semestres se guarda en la base de datos (lo editan moderadores y admin).
  const [curriculum, setCurriculum] = useState<Semester[]>(INITIAL_CURRICULUM);
  const { user, ready: userReady } = useSession();
  const design = useDesign();
  const canEdit = isApprover(user?.role);
  const canContribute = !!user && user.role !== 'maestro';
  const dirty = useRef(false);
  const [saveState, setSaveState] = useState<'' | 'saving' | 'saved' | 'error'>('');

  useEffect(() => {
    api<{ value: Semester[] | null }>('content/curriculum')
      .then(r => { if (Array.isArray(r.value) && r.value.length > 0) setCurriculum(r.value); })
      .catch(() => {});
  }, []);

  // Navigation state:
  // view: 'home' | 'semester' | 'module'
  // ?semestre=N abre el área de ese semestre; ?parque=1 es el atajo del 1.er semestre
  const startParams = new URLSearchParams(window.location.search);
  const startSemester = startParams.get('parque') === '1' ? 1 : Math.min(8, Math.max(0, Number(startParams.get('semestre')) || 0));
  const startInPark = startSemester > 0;
  const [view, setView] = useState<'home' | 'semester' | 'module'>(startInPark ? 'semester' : 'home');
  const [activeSemesterNum, setActiveSemesterNum] = useState<number>(startSemester || 1);
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);

  // Edit mode and modal states
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [moduleToEdit, setModuleToEdit] = useState<ModuleItem | null>(null);
  const [isAddingModule, setIsAddingModule] = useState<boolean>(false);
  const [isDataModalOpen, setIsDataModalOpen] = useState<boolean>(false);

  // Guardado automático en el servidor cuando un moderador hace cambios
  useEffect(() => {
    if (!dirty.current || !canEdit) return;
    setSaveState('saving');
    const t = setTimeout(() => {
      api('content/curriculum', { method: 'PUT', body: { value: curriculum, detail: 'Módulos del semestre' } })
        .then(() => { dirty.current = false; setSaveState('saved'); })
        .catch(() => setSaveState('error'));
    }, 800);
    return () => clearTimeout(t);
  }, [curriculum, canEdit]);
  const editCurriculum: typeof setCurriculum = (next) => { dirty.current = true; setCurriculum(next); };

  // Current active semester
  const currentSemester = curriculum.find((s) => s.number === activeSemesterNum) || curriculum[0];

  // Current selected module / project
  const selectedModule = currentSemester.modules.find((m) => m.id === selectedModuleId) || null;

  // Navigation handlers
  const goToHome = () => {
    setView('home');
    setSelectedModuleId(null);
    try { if (window.location.search) window.history.replaceState(null, '', '/'); } catch { /* nada */ }
  };

  const [menuOpen, setMenuOpen] = useState(false);
  const navItems: NavItem[] = [
    { label: 'Inicio', active: view === 'home', onClick: () => { setMenuOpen(false); goToHome(); } },
    { label: 'Parque', active: view !== 'home' && activeSemesterNum === 1, onClick: () => { setMenuOpen(false); goToSemester(1); } },
    { label: 'Módulos', href: '/modulos' },
    { label: 'Artículos', href: '/?articles=1' },
    { label: 'Podcast', href: '/?podcast=1' },
    { label: 'Serie', href: '/?serie=1' },
    { label: 'Calendario', href: '/?calendario=1' },
    { label: 'Biblioteca', href: '/?biblioteca=1' },
  ];

  const goToSemester = (semNum: number) => {
    setActiveSemesterNum(semNum);
    setSelectedModuleId(null);
    setView('semester');
    try { window.history.replaceState(null, '', semNum === 1 ? '/?parque=1' : `/?semestre=${semNum}`); window.dispatchEvent(new PopStateEvent('popstate')); } catch { /* nada */ }
    window.scrollTo({ top: 0 });
  };

  const goToModule = (modId: string, semNum?: number) => {
    if (semNum !== undefined) setActiveSemesterNum(semNum);
    setSelectedModuleId(modId);
    setView('module');
  };

  // Content updates
  const handleUpdateModule = (updated: ModuleItem) => {
    editCurriculum((prev) =>
      prev.map((sem) => {
        if (sem.number !== updated.semesterNumber) return sem;
        return {
          ...sem,
          modules: sem.modules.map((m) => (m.id === updated.id ? updated : m))
        };
      })
    );
  };

  const handleAddNewModule = (newMod: ModuleItem) => {
    editCurriculum((prev) =>
      prev.map((sem) => {
        if (sem.number !== newMod.semesterNumber) return sem;
        return {
          ...sem,
          modules: [...sem.modules, newMod]
        };
      })
    );
  };

  const handleMoveModule = (id: string, dir: -1 | 1) => {
    editCurriculum((prev) => prev.map((sem) => {
      if (sem.number !== activeSemesterNum) return sem;
      const mods = [...sem.modules];
      const i = mods.findIndex((m) => m.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= mods.length) return sem;
      [mods[i], mods[j]] = [mods[j], mods[i]];
      return { ...sem, modules: mods.map((m, k) => ({ ...m, order: k + 1 })) };
    }));
  };

  const handleDeleteModule = (id: string) => {
    editCurriculum((prev) => prev.map((sem) => sem.number !== activeSemesterNum ? sem
      : { ...sem, modules: sem.modules.filter((m) => m.id !== id).map((m, k) => ({ ...m, order: k + 1 })) }));
  };

  const handleUpdateSemester = (patch: Partial<Semester>) => {
    editCurriculum((prev) => prev.map((sem) => (sem.number === activeSemesterNum ? { ...sem, ...patch } : sem)));
  };

  const handleUpdateEmergentVideo = (updatedVideo: EmergentTechTeamVideo) => {
    editCurriculum((prev) =>
      prev.map((sem) => {
        if (sem.number !== 1) return sem;
        return {
          ...sem,
          emergentTechVideos: (sem.emergentTechVideos || []).map((v) =>
            v.id === updatedVideo.id ? updatedVideo : v
          ),
        };
      })
    );
  };

  const handleImportCurriculum = (imported: Semester[]) => {
    editCurriculum(imported);
    goToHome();
  };

  const handleResetCurriculum = () => {
    editCurriculum(INITIAL_CURRICULUM);
    goToHome();
  };

  return (
    <div className="min-h-screen bg-[#F3F5F2] text-[#1F2933] flex flex-col font-sans antialiased">
      {/* Barra superior */}
      <header className="sticky top-0 z-30 leaf-bar">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">Saltar al contenido</a>
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button onClick={goToHome} className="flex items-center gap-2.5 text-left">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#17623F]" aria-hidden="true"><Leaf size={20} className="text-white" /></span>
            <span className="whitespace-nowrap font-display text-lg font-bold text-[#17623F]">{design.home.logo}</span>
          </button>
          <nav aria-label="Principal" className="flex items-center gap-2 text-[15px] font-medium">
            <div className="hidden items-center gap-4 lg:flex">
              {navItems.map(item => <NavLink key={item.label} item={item} />)}
            </div>
            {canEdit && (
              <button
                onClick={() => setIsEditMode(!isEditMode)}
                className={`hidden min-h-10 rounded-full px-3 text-xs font-semibold sm:inline-flex sm:items-center ${isEditMode ? 'bg-amber-700 text-white' : 'border border-stone-300 text-stone-700'}`}
                title="Editar módulos y textos de la página"
              >
                {isEditMode ? 'Salir de edición' : 'Modo edición'}
              </button>
            )}
            <LoginButton user={userReady ? user : undefined} />
            <button type="button" onClick={() => setMenuOpen(o => !o)} aria-expanded={menuOpen} aria-controls="menu-movil"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#C9D2C8] px-3 text-sm font-semibold text-[#1F2933] lg:hidden">
              {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}<span className="hidden sm:inline">Menú</span><span className="sr-only sm:hidden">Menú</span>
            </button>
          </nav>
        </div>
        {menuOpen && <div id="menu-movil" className="border-t border-[#DDE3DC] bg-white lg:hidden">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-1 px-4 py-3 sm:grid-cols-4">
            {navItems.map(item => <NavLink key={item.label} item={item} mobile />)}
            {canEdit && <button type="button" onClick={() => { setIsEditMode(!isEditMode); setMenuOpen(false); }}
              className="flex min-h-11 items-center rounded-lg px-3 font-semibold text-amber-800 hover:bg-[#F3F5F2] sm:hidden">{isEditMode ? 'Salir de edición' : 'Modo edición'}</button>}
          </div>
        </div>}
      </header>

      {isEditMode && canEdit && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
          Modo edición activo: los cambios se guardan para todos los visitantes.{' '}
          {saveState === 'saving' && 'Guardando…'}
          {saveState === 'saved' && 'Guardado ✓'}
          {saveState === 'error' && <strong className="text-red-700">No se pudo guardar. Revisa tu conexión o vuelve a entrar.</strong>}
        </div>
      )}

      {/* MAIN VIEW SWITCHER */}
      <main id="contenido" className={view === 'home' ? 'flex-1 w-full' : 'flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14'}>
        {view === 'home' && (
          <HomePage design={design} curriculum={curriculum} user={userReady ? user : undefined}
            onSemester={goToSemester} onModule={(id) => goToModule(id, 1)} />
        )}

        {/* VIEW 2: SEMESTER (5 Projects + Tecnologías Emergentes for Semester 1; Blank for 2-8) */}
        {view === 'semester' && (
          <SemesterView
            semester={currentSemester}
            onBackToHome={goToHome}
            onSelectModule={(mod) => goToModule(mod.id)}
            onAddNewModule={() => setIsAddingModule(true)}
            onEditModule={(mod) => setModuleToEdit(mod)}
            onUpdateEmergentVideo={handleUpdateEmergentVideo}
            onMoveModule={handleMoveModule}
            onDeleteModule={handleDeleteModule}
            onUpdateSemester={handleUpdateSemester}
            isEditMode={isEditMode}
            user={userReady ? user : undefined}
            onSemester={goToSemester}
          />
        )}

        {/* VIEW 3: PROJECT DETAIL */}
        {view === 'module' && selectedModule && (
          <ModuleDetailView
            module={selectedModule}
            semesterName={currentSemester.name}
            allSemesterModules={currentSemester.modules}
            onBackToSemester={() => setView('semester')}
            onSelectModule={(mod) => setSelectedModuleId(mod.id)}
            onEditModule={(mod) => setModuleToEdit(mod)}
            isEditMode={isEditMode}
            canContribute={canContribute}
          />
        )}
      </main>

      {/* Minimalist Footer */}
      <footer className="leaf-bar mt-auto py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div>
            <strong className="text-stone-800 font-semibold block">
              Escuela Normal Superior «Profesor Moisés Sáenz Garza»
            </strong>
            <p className="text-stone-500">
              Generación 2026–2030 · Licenciatura en Enseñanza y Aprendizaje de la Física
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs text-stone-400">
            <button onClick={goToHome} className="hover:text-stone-700 transition cursor-pointer">
              Inicio
            </button>
            <span>·</span>
            <button onClick={() => goToSemester(1)} className="hover:text-stone-700 transition cursor-pointer">
              Parque
            </button>
            <span>·</span>
            <a href="/modulos" className="hover:text-stone-700">Módulos</a>
            <span>·</span>
            <a href="/panel" className="hover:text-stone-700">Panel</a>

          </div>
        </div>
        <LegalLinks className="mx-auto mt-4 max-w-6xl border-t border-[#E3E8E2] px-4 pt-4 text-stone-600 sm:px-6" />
      </footer>

      {/* Modals */}
      {moduleToEdit && (
        <EditModuleModal
          module={moduleToEdit}
          isOpen={!!moduleToEdit}
          onClose={() => setModuleToEdit(null)}
          onSave={handleUpdateModule}
        />
      )}

      {isAddingModule && (
        <AddModuleModal
          semesterNumber={activeSemesterNum}
          existingCount={currentSemester.modules.length}
          isOpen={isAddingModule}
          onClose={() => setIsAddingModule(false)}
          onAdd={handleAddNewModule}
        />
      )}


    </div>
  );
}

interface NavItem { label: string; href?: string; onClick?: () => void; active?: boolean }

function NavLink({ item, mobile }: { item: NavItem; mobile?: boolean }) {
  const cls = mobile
    ? `flex min-h-11 items-center rounded-lg px-3 font-semibold ${item.active ? 'bg-[#E6F2EB] text-[#17623F]' : 'text-[#1F2933] hover:bg-[#F3F5F2]'}`
    : `inline-flex min-h-11 items-center border-b-2 px-0.5 ${item.active ? 'border-[#E8731C] text-[#17623F]' : 'border-transparent text-[#1F2933] hover:text-[#17623F]'}`;
  return item.href
    ? <a href={item.href} className={cls}>{item.label}</a>
    : <button type="button" onClick={item.onClick} aria-current={item.active ? 'page' : undefined} className={cls}>{item.label}</button>;
}

