import { Modal } from '../shared/Modal.jsx';
import { displayName } from '../heroes/heroDossiers.js';

function heroErrorField(error) {
  if (error?.status !== 400) return undefined;
  const fields = [
    ['Nome', 'nome'],
    ['Habilidade', 'habilidade'],
    ['Nível', 'nivel'],
    ['Categoria', 'categoria'],
    ['Origem', 'origem'],
  ];
  return fields.find(([prefix]) => error.message.startsWith(prefix))?.[1];
}

function FieldError({ name, message }) {
  return message && <span className="field__error" id={`error-${name}`} role="alert">{message}</span>;
}

function HeroSelect({ name, label, defaultValue = '', empty, error, autoFocus, required }) {
  const options = __HERO_OPTIONS__[name];
  const savedOption = defaultValue && !options.includes(defaultValue);

  return (
    <label className="field">
      <span>{label}</span>
      <select
        name={name}
        required={required}
        defaultValue={defaultValue}
        data-dialog-focus={autoFocus || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `error-${name}` : undefined}
      >
        {empty && <option value="">{empty}</option>}
        {savedOption && <option>{defaultValue}</option>}
        {options.map((option) => (
          <option key={option} value={option}>{name === 'nome' ? displayName(option) : option}</option>
        ))}
      </select>
      <FieldError name={name} message={error} />
    </label>
  );
}

export function HeroDialog({ action, pending, problem, onClose, onSubmit, blocked, children }) {
  const editing = action.type === 'edit';
  const nome = action.hero?.nome ?? action.nome;
  const values = action.draft ?? action.hero ?? { nome };
  const errorField = heroErrorField(problem);
  const errorFor = (name) => errorField === name ? problem.message : undefined;
  const title = editing ? `Editar ficha de ${displayName(nome)}` : 'Adicionar herói';

  function submit(event) {
    event.preventDefault();
    onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return (
    <Modal title={title} pending={pending} onClose={onClose}>
      {action.draft && <p className="form-dialog__message" role="status">Rascunho recuperado. Revise os campos antes de enviar.</p>}
      <form onSubmit={submit}>
        <fieldset disabled={pending}>
          <legend className="sr-only">{title}</legend>
          {editing ? null : nome ? (
            <p className="quartel-form-name">{displayName(nome)}</p>
          ) : (
            <HeroSelect name="nome" label="Nome do herói" defaultValue={values.nome} empty="Selecione o nome" error={errorFor('nome')} autoFocus required />
          )}
          <HeroSelect name="habilidade" label="Habilidade" defaultValue={values.habilidade} empty="Selecione a habilidade" error={errorFor('habilidade')} autoFocus={Boolean(nome)} required />
          <div className="form-dialog__columns">
            <HeroSelect name="categoria" label={editing ? 'Categoria' : 'Categoria (opcional)'} defaultValue={values.categoria} empty={editing ? undefined : 'Herói (padrão)'} error={errorFor('categoria')} />
            <label className="field">
              <span>{editing ? 'Nível' : 'Nível (opcional)'}</span>
              <input
                type="number"
                name="nivel"
                min="1"
                max="100"
                step="1"
                required={editing}
                defaultValue={values.nivel ?? 1}
                aria-invalid={errorFor('nivel') ? true : undefined}
                aria-describedby={errorFor('nivel') ? 'error-nivel' : undefined}
              />
              <FieldError name="nivel" message={errorFor('nivel')} />
            </label>
          </div>
          <HeroSelect name="origem" label="Origem (opcional)" defaultValue={values.origem ?? ''} empty="Sem origem" error={errorFor('origem')} />
          {problem && !errorField && <p className="field__error" role="alert">{problem.message}</p>}
          {children}
          <div className="form-dialog__actions">
            <button className="button button--red" type="submit" disabled={blocked}>
              {pending ? 'Salvando…' : editing ? 'Salvar alterações' : 'Adicionar à equipe'}
            </button>
            <button className="text-button" type="button" onClick={onClose}>Cancelar</button>
          </div>
        </fieldset>
        <div className="sr-only" role="status">{pending ? 'Salvando ficha.' : ''}</div>
      </form>
    </Modal>
  );
}
