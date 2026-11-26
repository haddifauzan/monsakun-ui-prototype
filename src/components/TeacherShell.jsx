import React, { useState } from 'react';
import {
  LayoutDashboard,
  School,
  BookOpen,
  FilePlus2,
  ChevronRight,
  Menu,
  X,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowRightLeft,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS = [
  { id: 'teacher-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'teacher-classrooms', label: 'Kelas', icon: School },
  { id: 'teacher-predefined', label: 'Soal Bawaan (Referensi)', icon: BookOpen },
  { id: 'teacher-editor', label: 'Buat Soal', icon: FilePlus2 },
];

export function TeacherShell({
  activeNav,
  breadcrumbs = [],
  onNavigate,
  onLogout,
  onSwitchToStudent,
  children,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const renderNavLinks = (isCollapsed = false) => (
    <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Navigasi Guru">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeNav === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onNavigate(item.id);
              setDrawerOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3 h-10 rounded-[10px] text-sm font-medium transition-colors relative ${
              isActive
                ? 'bg-tint-primary text-brand-primary-ink font-semibold'
                : 'text-brand-text hover:bg-brand-bg'
            }`}
          >
            {isActive && (
              <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-brand-primary" aria-hidden="true" />
            )}
            <Icon className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span className="truncate">{item.label}</span>}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-brand-bg flex font-inter text-brand-text">
      {/* Desktop Sidebar (256px / 72px collapsed) */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-brand-border shrink-0 transition-all duration-150 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-brand-border">
          {!collapsed && <BrandLogo variant="dark" onClick={() => onNavigate('teacher-dashboard')} />}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-brand-muted-strong hover:bg-brand-bg mx-auto lg:mx-0"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {renderNavLinks(collapsed)}

        <div className="p-3 border-t border-brand-border space-y-1">
          <button
            type="button"
            onClick={onSwitchToStudent}
            className="w-full flex items-center gap-3 px-3 h-10 rounded-[10px] text-sm font-medium text-brand-primary-ink bg-tint-primary/60 hover:bg-tint-primary transition-colors"
            title="Pindah ke Antarmuka Siswa (Prototype)"
          >
            <ArrowRightLeft className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Lihat Mode Siswa</span>}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 h-10 rounded-[10px] text-sm font-medium text-brand-muted-strong hover:bg-tint-coral hover:text-brand-coral-ink transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Drawer (< 1024px) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-[rgba(51,51,68,0.55)]"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-64 bg-white h-full flex flex-col shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-brand-border">
              <BrandLogo variant="dark" onClick={() => onNavigate('teacher-dashboard')} />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-brand-bg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavLinks(false)}
            <div className="p-3 border-t border-brand-border space-y-1">
              <button
                type="button"
                onClick={onSwitchToStudent}
                className="w-full flex items-center gap-2 px-3 h-10 rounded-[10px] text-sm font-medium text-brand-primary-ink bg-tint-primary"
              >
                <ArrowRightLeft className="w-4 h-4" />
                <span>Lihat Mode Siswa</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-2 px-3 h-10 rounded-[10px] text-sm font-medium text-brand-coral-ink hover:bg-tint-coral"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Right Column: Top Header + Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-brand-border px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka navigasi"
              className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-brand-text hover:bg-brand-bg"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm truncate">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <ChevronRight className="w-4 h-4 text-brand-muted-strong shrink-0" />}
                  {crumb.onClick ? (
                    <button
                      type="button"
                      onClick={crumb.onClick}
                      className="text-brand-muted-strong hover:text-brand-primary-ink font-medium truncate"
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span className="text-brand-text font-semibold truncate">{crumb.label}</span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-brand-text leading-tight">Bu Ratna</p>
              <p className="text-xs text-brand-muted-strong">Guru Matematika</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-tint-primary text-brand-primary-ink font-semibold text-sm flex items-center justify-center">
              BR
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
