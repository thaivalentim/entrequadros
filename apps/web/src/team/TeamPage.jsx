import { ProfilePage } from '../account/ProfilePage.jsx';
import { useProfile } from '../account/useProfile.js';
import { HeroDossier } from '../heroes/HeroDossier.jsx';
import { TeamLayout } from './TeamLayout.jsx';
import { TeamWorkspace } from './TeamWorkspace.jsx';

export function TeamPage(props) {
  const account = useProfile(props.session?.token, props.onExpire);
  if (props.route.page === 'profile') return <ProfilePage {...props} {...account} />;
  if (props.session) return <TeamWorkspace {...props} profile={account.profile} />;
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
