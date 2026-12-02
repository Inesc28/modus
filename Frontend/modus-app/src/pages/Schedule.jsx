import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarDays, Plus } from 'lucide-react';
import BlockCard from '../components/schedule/BlockCard';
import BlockFormModal from '../components/schedule/BlockFormModal';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import { scheduleApi } from '../services/api';
import { getErrorMessage } from '../utils/validation';
import { WEEK_DAYS } from '../utils/schedule';

function Stat({ label, value }) {
  return (
    <div className="rounded-lg bg-white/10 px-3 py-2">
      <dt className="text-caption text-white/75">{label}</dt>
      <dd className="text-lg font-bold tabular-nums">{value}</dd>
    </div>
  );
}

function currentDayIndex() {
  const today = new Date().getDay();
  return today === 0 ? 6 : today - 1;
}

export default function Schedule() {
  const [blocks, setBlocks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedDay, setSelectedDay] = useState(currentDayIndex);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      const [blocksResult, summaryResult] = await Promise.all([
        scheduleApi.list(),
        scheduleApi.summary(),
      ]);

      setBlocks(blocksResult.data);
      setSummary(summaryResult.data);
      setStatus('ready');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    // La carga inicial solo actualiza estado cuando llega la respuesta HTTP.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const byDay = useMemo(() => {
    const groups = Object.fromEntries(WEEK_DAYS.map((day) => [day.value, []]));

    for (const block of blocks) {
      groups[block.day]?.push(block);
    }

    for (const key of Object.keys(groups)) {
      groups[key].sort((a, b) => a.start_time.localeCompare(b.start_time));
    }

    return groups;
  }, [blocks]);

  const openCreate = () => {
    setEditingBlock(null);
    setModalOpen(true);
  };

  const openEdit = (block) => {
    setEditingBlock(block);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingBlock(null);
  };

  const handleSaved = (_block, isEditing) => {
    closeModal();
    setNotice(isEditing ? 'Bloque actualizado correctamente.' : 'Bloque guardado. Tus horas libres se recalcularon.');
    load();
  };

  const handleDeleted = () => {
    closeModal();
    setNotice('Bloque eliminado. Tus horas libres se recalcularon.');
    load();
  };

  return (
    <section className="space-y-5">
      {notice && (
        <Alert
          tone="success"
          title={notice}
          action={
            <Button variant="ghost" onClick={() => setNotice('')}>
              Cerrar
            </Button>
          }
        />
      )}

      <PageHeader
        eyebrow="Balance estudio + trabajo"
        title="Horario Semanal"
        description="Registra tus clases y tu trabajo para calcular tus horas libres reales."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Registrar bloque
          </Button>
        }
      />

      {status === 'loading' && (
        <div className="h-48 animate-pulse rounded-card bg-slate-100" role="status">
          <span className="sr-only">Cargando horario…</span>
        </div>
      )}

      {status === 'error' && (
        <EmptyState
          icon={AlertCircle}
          title="No pudimos cargar el horario"
          description={errorMessage}
          action={
            <Button variant="secondary" onClick={load}>
              Reintentar
            </Button>
          }
        />
      )}

      {status === 'ready' && summary && (
        <>
          <section
            className="rounded-card p-5 text-white shadow-card sm:p-6"
            aria-label="Resumen de horas libres"
            style={{
              background: 'linear-gradient(140deg, #0B2C48 0%, #215185 55%, #4473B9 100%)',
            }}
          >
            <p className="text-sm text-white/85">Disponibilidad neta semanal</p>
            <p className="mt-1 text-display font-bold tabular-nums">
              {summary.free_hours}h libres
            </p>
            <p className="mt-1 text-caption text-white/75">
              Ventana {summary.window_start}–{summary.window_end} · lunes a domingo
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat label="Clases" value={`${summary.class_hours}h`} />
              <Stat label="Trabajo" value={`${summary.work_hours}h`} />
              <Stat label="Otros" value={`${summary.other_hours}h`} />
              <Stat label="Ocupado" value={`${summary.busy_hours}h`} />
            </dl>
          </section>

          {blocks.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Aún no hay bloques"
              description="Agrega tus clases y turnos de trabajo para ver tu semana y calcular tus horas libres."
              action={
                <Button onClick={openCreate}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Registrar bloque
                </Button>
              }
            />
          ) : (
            <>
              <div className="lg:hidden">
                <div
                  role="tablist"
                  aria-label="Seleccionar día de la semana"
                  className="grid grid-cols-7 gap-1"
                >
                  {WEEK_DAYS.map((day) => {
                    const isActive = selectedDay === day.value;

                    return (
                      <button
                        key={day.value}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-controls="day-blocks"
                        onClick={() => setSelectedDay(day.value)}
                        className={`min-h-12 rounded-lg border text-sm font-semibold transition-colors ${
                          isActive
                            ? 'border-modus-prusia bg-modus-prusia text-white'
                            : 'border-modus-border/60 bg-white text-modus-oceano hover:border-modus-francia'
                        }`}
                      >
                        {day.short}
                      </button>
                    );
                  })}
                </div>

                <div id="day-blocks" className="mt-4 space-y-2">
                  {byDay[selectedDay]?.length ? (
                    byDay[selectedDay].map((block) => (
                      <BlockCard key={block.id} block={block} onSelect={openEdit} />
                    ))
                  ) : (
                    <p className="rounded-card border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-modus-muted">
                      Sin bloques este día.
                    </p>
                  )}
                </div>
              </div>

              <div className="hidden gap-3 lg:grid lg:grid-cols-7">
                {WEEK_DAYS.map((day) => (
                  <Card key={day.value} className="p-3">
                    <h2 className="text-sm font-semibold text-modus-prusia">{day.label}</h2>
                    <p className="text-caption text-modus-muted">
                      {byDay[day.value]?.length ?? 0} bloques
                    </p>

                    <div className="mt-3 space-y-2">
                      {byDay[day.value]?.length ? (
                        byDay[day.value].map((block) => (
                          <BlockCard key={block.id} block={block} onSelect={openEdit} />
                        ))
                      ) : (
                        <p className="rounded-lg bg-modus-surface p-3 text-caption text-modus-muted">
                          Sin bloques
                        </p>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {modalOpen && (
        <BlockFormModal
          key={editingBlock?.id ?? 'new'}
          block={editingBlock}
          onClose={closeModal}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
        />
      )}
    </section>
  );
}
