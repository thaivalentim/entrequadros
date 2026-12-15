import { HeroDossier } from '../heroes/HeroDossier.jsx';
import { TeamLayout } from './TeamLayout.jsx';
import { TeamWorkspace } from './TeamWorkspace.jsx';

export function TeamPage(props) {
  if (props.session) return <TeamWorkspace {...props} />;
  if (props.route.page === 'dossier') return <HeroDossier {...props} nome={props.route.nome} />;

  return (
    <TeamLayout {...props}>
      <div className="quartel-state quartel-state--entry">
        <h2>Entre para acessar sua equipe.</h2>
        <p>
          {props.expired
            ? 'Sua sessão terminou. Entre novamente para continuar.'
            : 'Acesse sua conta para consultar e editar suas fichas.'}
        </p>
        <button id="quartel-enter" className="button button--red" type="button" onClick={props.onLogin}>
          Entrar
        </button>
      </div>
    </TeamLayout>
  );
}
