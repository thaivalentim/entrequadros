import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HeroDossier } from '../heroes/HeroDossier.jsx';
import { displayName, heroDossiers } from '../heroes/heroDossiers.js';
import { heroEasterEggs } from '../heroes/heroEasterEggs.js';
import { Modal } from '../shared/Modal.jsx';
import { request } from '../shared/api.js';
import { HeroDialog } from './HeroDialog.jsx';
import { TeamLayout } from './TeamLayout.jsx';
import { HeroFields, TeamRoster } from './TeamRoster.jsx';
import { useTeam } from './useTeam.js';

const heroFields = ['nome', 'habilidade', 'nivel', 'categoria', 'origem', 'updatedAt'];

function RemoveDialog({ hero, pending, problem, onClose, onSubmit }) {
  return (
    <Modal title={`Remover ${displayName(hero.nome)} da sua equipe?`} pending={pending} onClose={onClose}>
      <p className="form-dialog__message">A ficha salva será excluída.</p>
      {problem && (
        <p className="form-dialog__message field__error" role="alert">
          {problem.message}
        </p>
      )}
      {problem?.currentHero && <HeroFields hero={problem.currentHero} />}
      <div className="form-dialog__actions quartel-confirm">
        <button className="button" type="button" data-dialog-focus onClick={onClose} disabled={pending}>
          Cancelar
        </button>
        <button
          className="button button--red"
          type="button"
          onClick={() => onSubmit({})}
          disabled={pending || problem?.status === 404}
        >
          {pending ? 'Removendo…' : 'Remover da equipe'}
        </button>
      </div>
      <div className="sr-only" role="status">
        {pending ? 'Removendo ficha.' : ''}
      </div>
    </Modal>
  );
}

function RecruitmentClipping({ newspaper, headline, message }) {
  return (
    <div
      id="recruitment-confirmation"
      className="quartel-clipping"
      role="group"
      aria-labelledby="recruitment-masthead"
      tabIndex={-1}
    >
      <div className="quartel-clipping__nameplate">
        <p className="quartel-clipping__masthead" id="recruitment-masthead">
          {newspaper}
        </p>
        <p className="quartel-clipping__edition">
          <strong>Edição extra</strong>
          <span>Nova York</span>
        </p>
      </div>
      <h2 className="quartel-clipping__headline">{headline}</h2>
      <p className="quartel-clipping__deck">{message}</p>
    </div>
  );
}

export function TeamWorkspace({
  session,
  route,
  recoveredAction,
  catalogFilters,
  onChangeView,
  onExpire,
  onFormClosed,
  ...frame
}) {
  const { token } = session;
  const { result, refresh } = useTeam(token, onExpire);
  const [selectedId, setSelectedId] = useState(recoveredAction?.hero?.id);
  const [localAction, setAction] = useState(
    recoveredAction?.type === 'mission' ? null : (recoveredAction ?? null),
  );
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState(null);
  const [notice, setNotice] = useState(null);
  const writing = useRef(null);
  const trigger = useRef(null);
  const focusNext = useRef(null);

  const team = result?.team;
  const { view } = route;
  const readingDossier = route.page === 'dossier';
  const dossierMember = readingDossier && team?.find((hero) => hero.nome === route.nome);
  const selected = team?.find((hero) => hero.id === selectedId) ?? team?.[0];
  const action = localAction ?? (route.create ? { type: 'create', nome: route.nome } : null);
  const duplicateName = problem?.status === 409 ? problem.nome : action?.nome;
  const duplicate = duplicateName && team?.find((hero) => hero.nome === duplicateName);

  useEffect(() => () => writing.current?.abort(), []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => {
      if (document.activeElement?.id === 'recruitment-confirmation') {
        focusNext.current = { id: notice.focusId };
      }
      setNotice(null);
    }, 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  useLayoutEffect(() => {
    if (action || !focusNext.current) return;
    const { element, id } = focusNext.current;
    const target = element?.isConnected ? element : document.getElementById(id);
    if (target) {
      focusNext.current = null;
      target.focus();
    }
  });

  function openAction(nextAction, element) {
    trigger.current = element;
    setProblem(null);
    setNotice(null);
    setAction(nextAction);
  }

  function closeAction(nextFocus) {
    focusNext.current = nextFocus ?? {
      element: trigger.current,
      id: view === 'catalogo' ? 'catalog-search' : selected ? `integrante-${selected.id}` : 'painel-equipe',
    };
    trigger.current = null;
    setProblem(null);
    setAction(null);
    onFormClosed();
  }

  function viewHero(hero) {
    onChangeView('equipe', true);
    setSelectedId(hero.id);
    const target = { id: `ficha-titulo-${hero.id}` };
    if (action) closeAction(target);
    else focusNext.current = target;
  }

  async function submitAction(values) {
    if (writing.current || !action) return;
    const { type, hero, originalHero = hero } = action;
    const nome = hero?.nome ?? action.nome ?? values.nome;
    const draft = type === 'remove' ? undefined : { ...action, draft: { ...values, nome } };
    const controller = new AbortController();
    const options = { token, signal: controller.signal };
    writing.current = controller;
    setPending(true);
    setProblem(null);

    try {
      if (hero) {
        const { hero: currentHero } = await request(`/heroes/${hero.id}`, options);
        if (heroFields.some((field) => currentHero[field] !== hero[field])) {
          throw Object.assign(
            new Error(
              'A ficha mudou em outra aba. Confira os dados atuais abaixo antes de confirmar novamente.',
            ),
            { currentHero },
          );
        }
      }

      if (type === 'remove') {
        const index = team?.findIndex((item) => item.id === hero.id) ?? 0;
        await request(`/heroes/${hero.id}`, { ...options, method: 'DELETE' });
        if (controller.signal.aborted) return;
        const updated = await refresh();
        if (controller.signal.aborted) return;
        const neighbor = updated?.[Math.max(0, Math.min(index, updated.length - 1))];
        setSelectedId(neighbor?.id);
        setNotice({ message: `${displayName(nome)} saiu da equipe.` });
        closeAction({ id: neighbor ? `integrante-${neighbor.id}` : 'painel-equipe' });
      } else {
        const { habilidade, nivel, categoria, origem } = values;
        const edit = type === 'edit';
        const body = {
          ...(edit ? {} : { nome }),
          habilidade,
          ...(nivel && { nivel: Number(nivel) }),
          ...(categoria && { categoria }),
          ...(origem || edit ? { origem: origem || null } : {}),
        };
        const changes = edit
          ? Object.fromEntries(
              Object.entries(body).filter(([field, value]) => {
                const originalValue = field === 'origem' ? originalHero.origem || null : originalHero[field];
                return value !== originalValue && value !== hero[field];
              }),
            )
          : body;
        const { hero: saved } = await request(edit ? `/heroes/${hero.id}` : '/heroes/create', {
          ...options,
          method: edit ? 'PUT' : 'POST',
          body: changes,
        });
        if (controller.signal.aborted) return;
        const updated = await refresh();
        if (controller.signal.aborted) return;
        const clipping = !edit && heroEasterEggs[heroDossiers[nome]?.id]?.recruitment;
        const message = edit ? 'Ficha atualizada.' : `${displayName(nome)} entrou na equipe.`;
        onChangeView('equipe', true);
        setSelectedId(saved?.id);
        const target = updated?.find((item) => item.id === saved?.id);
        const focusId = target ? `ficha-titulo-${target.id}` : 'painel-equipe';
        setNotice({ message, clipping, focusId });
        closeAction({ id: clipping ? 'recruitment-confirmation' : focusId });
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error.sessionExpired) {
        onExpire(token, draft);
        return;
      }

      setProblem({ message: error.message, status: error.status, currentHero: error.currentHero, nome });
      if (error.currentHero) setAction({ ...action, hero: error.currentHero, originalHero });
      if (error.currentHero || error.status !== 400) await refresh(draft);
    } finally {
      if (!controller.signal.aborted) {
        writing.current = null;
        setPending(false);
      }
    }
  }

  function addHero(nome, element) {
    openAction({ type: 'create', nome }, element);
  }

  function retry() {
    if (!action) focusNext.current = { id: view === 'catalogo' ? 'catalog-search' : 'painel-equipe' };
    void refresh();
  }

  return (
    <>
      {readingDossier ? (
        <HeroDossier
          {...frame}
          nome={route.nome}
          session={session}
          member={dossierMember}
          onAdd={addHero}
          onMember={viewHero}
        />
      ) : (
        <TeamLayout
          {...frame}
          route={route}
          session={session}
          onChangeView={onChangeView}
          catalogFilters={catalogFilters}
          result={result}
          catalogActions={{ onRetry: retry, onAdd: addHero, onView: viewHero }}
          missionActions={{
            onRetry: refresh,
            onExpire,
            onDraftRead: onFormClosed,
            draft: recoveredAction?.type === 'mission' ? recoveredAction : null,
          }}
          feedback={
            notice?.clipping ? (
              <RecruitmentClipping {...notice.clipping} message={notice.message} />
            ) : (
              <div className="quartel-feedback" aria-hidden="true">
                {notice?.message}
              </div>
            )
          }
        >
          <TeamRoster
            result={result}
            selected={selected}
            onSelect={setSelectedId}
            onAdd={addHero}
            onEdit={(hero, element) => openAction({ type: 'edit', hero }, element)}
            onRemove={(hero, element) => openAction({ type: 'remove', hero }, element)}
            onRetry={retry}
          />
        </TeamLayout>
      )}

      <div className="sr-only" role="status">
        {!action && notice?.message}
      </div>
      {action?.type === 'remove' ? (
        <RemoveDialog
          hero={action.hero}
          pending={pending}
          problem={problem}
          onClose={() => closeAction()}
          onSubmit={submitAction}
        />
      ) : (
        action && (
          <HeroDialog
            action={action}
            pending={pending}
            problem={problem}
            blocked={
              problem?.status === 404 ||
              Boolean(duplicate && action.nome) ||
              (problem?.status === 409 && !team)
            }
            onClose={() => closeAction()}
            onSubmit={submitAction}
          >
            {problem?.currentHero && <HeroFields hero={problem.currentHero} />}
            {duplicate && !problem && <p>Este herói já está na sua equipe.</p>}
            {duplicate && (
              <button className="text-button" type="button" onClick={() => viewHero(duplicate)}>
                Ver ficha existente <span aria-hidden="true">↗</span>
              </button>
            )}
            {problem?.status === 409 && result?.error && (
              <button className="text-button" type="button" onClick={retry}>
                Atualizar equipe
              </button>
            )}
            {problem?.status === 409 && team && !duplicate && (
              <p>Você pode tentar adicionar este herói novamente.</p>
            )}
            {problem?.status === 409 && !result && !pending && <p role="status">Atualizando a equipe…</p>}
          </HeroDialog>
        )
      )}
    </>
  );
}
