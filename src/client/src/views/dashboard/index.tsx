import {
  ResponsiveGridLayout,
  ResponsiveLayouts,
  useContainerWidth,
} from 'react-grid-layout';
import { defaultGrid } from '../../utils/gridConstants';
import { useLocalStorage } from '../../hooks/UseLocalStorage';
import { LoadingCard } from '../../components/loading/LoadingCard';
import { Link } from '../../components/link/Link';
import { Button } from '@/components/ui/button';
import {
  ChevronRight,
  GripVertical,
  LayoutDashboard,
  Lock,
  Pencil,
  Plus,
  Settings2,
} from 'lucide-react';
import { useDashDispatch, useDashState } from '../../context/DashContext';
import Modal from '../../components/modal/ReactModal';
import { getWidgets } from './widgets/helpers';
import { DashboardModal } from './modal';
import { useState } from 'react';
import { cn } from '../../lib/utils';

export type StoredWidget = {
  id: number;
};

const Dashboard = () => {
  const { width, containerRef, mounted } = useContainerWidth();
  const { modalType } = useDashState();
  const dispatch = useDashDispatch();
  const [editMode, setEditMode] = useState(false);

  const [layouts, setLayouts] = useLocalStorage<ResponsiveLayouts>(
    'layouts',
    {}
  );
  const [availableWidgets] = useLocalStorage<StoredWidget[]>(
    'dashboardWidgets',
    []
  );

  const handleChange = (_: any, layouts: any) => {
    setLayouts(layouts);
  };

  const widgets = getWidgets(availableWidgets, width, [{ id: 28 }]);

  if (!widgets.length) {
    return (
      <div className="h-[80vh] w-full flex flex-col gap-3 justify-center items-center">
        <LayoutDashboard className="text-muted-foreground" size={40} />
        <h4 className="text-lg font-medium">No Widgets Enabled</h4>
        <p className="text-sm text-muted-foreground">
          Add widgets to build your dashboard
        </p>
        <Link href={'settings/dashboard'}>
          <Button variant="outline">
            <Settings2 size={15} />
            Manage Widgets
            <ChevronRight size={15} />
          </Button>
        </Link>
      </div>
    );
  }

  const renderContent = () => {
    if (!mounted) {
      return <LoadingCard noCard={true} loadingHeight={'90vh'} />;
    }
    return (
      <>
        {/* Floating toolbar */}
        <div className="sticky top-3 z-50 flex justify-end px-2 mb-1 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto bg-background/80 backdrop-blur-sm border border-border/60 rounded-xl px-3 py-2 shadow-lg">
            {editMode && (
              <Link href={'settings/dashboard'} noStyling>
                <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs">
                  <Plus size={13} />
                  Add Widget
                </Button>
              </Link>
            )}
            <Button
              variant={editMode ? 'default' : 'outline'}
              size="sm"
              className={cn(
                'h-7 gap-1.5 text-xs transition-all',
                editMode && 'bg-orange-500 hover:bg-orange-600 text-white border-0'
              )}
              onClick={() => setEditMode(e => !e)}
            >
              {editMode ? (
                <>
                  <Lock size={12} />
                  Done
                </>
              ) : (
                <>
                  <Pencil size={12} />
                  Edit
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Grid */}
        <div
          className={cn(
            '[&_.react-resizable-handle]:opacity-0 [&_.react-resizable-handle]:transition-opacity',
            editMode && '[&_.react-resizable-handle]:opacity-100',
            '[&_.react-resizable-handle::after]:border-b-2 [&_.react-resizable-handle::after]:border-r-2 [&_.react-resizable-handle::after]:border-orange-400',
            '[&_.react-resizable-handle]:w-5 [&_.react-resizable-handle]:h-5'
          )}
        >
          <ResponsiveGridLayout
            className="layout"
            layouts={layouts}
            rowHeight={28}
            width={width}
            margin={[10, 10]}
            breakpoints={defaultGrid.breakpoints}
            cols={defaultGrid.columns}
            isDraggable={editMode}
            isResizable={editMode}
            draggableHandle=".drag-handle"
            dragConfig={{ bounded: true }}
            onLayoutChange={handleChange}
          >
            {widgets.map(w => (
              <div
                key={w.id}
                data-grid={w.default}
                className={cn(
                  'flex flex-col overflow-hidden rounded-xl bg-card text-card-foreground',
                  'ring-1 ring-border/60 shadow-sm transition-all duration-200',
                  editMode && 'ring-orange-400/40 shadow-orange-500/10 shadow-md cursor-default'
                )}
              >
                {/* Widget header — drag handle */}
                <div
                  className={cn(
                    'drag-handle flex items-center justify-between px-3 py-1.5 border-b border-border/40 select-none',
                    editMode
                      ? 'cursor-grab active:cursor-grabbing bg-muted/60'
                      : 'cursor-default bg-transparent'
                  )}
                >
                  <span className="text-[11px] font-medium text-muted-foreground tracking-wide uppercase">
                    {w.name}
                    {w.subgroup ? ` · ${w.subgroup}` : ''}
                  </span>
                  {editMode && (
                    <GripVertical
                      size={14}
                      className="text-muted-foreground/60 shrink-0"
                    />
                  )}
                </div>

                {/* Widget content */}
                <div className="flex-1 flex justify-center items-center overflow-hidden p-2 min-h-0">
                  <w.component />
                </div>
              </div>
            ))}
          </ResponsiveGridLayout>
        </div>

        <Modal
          isOpen={!!modalType}
          closeCallback={() => dispatch({ type: 'openModal', modalType: '' })}
        >
          <DashboardModal />
        </Modal>
      </>
    );
  };

  return (
    <div className="w-full" ref={containerRef}>
      {renderContent()}
    </div>
  );
};

export default Dashboard;
