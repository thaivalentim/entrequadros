import { useRef, useState } from 'react';
import { QuartelBanner, QuartelHeader } from '../team/TeamLayout.jsx';
import { Avatar } from './Avatar.jsx';
import './profile.css';

const photoHint = 'JPG, PNG ou WebP de até 2 MB.';

async function readPhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
    throw new Error('Escolha uma imagem ' + photoHint);
  }
  const image = new Image();
  try {
    image.src = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    await image.decode();
    return image.src;
  } catch {
    throw new Error('Não foi possível abrir essa foto. Escolha outra imagem.');
  }
}

function ProfileDetails({ profile, save, onExpired, onSignOut }) {
  const [draft, setDraft] = useState(null);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState('');
  const [saved, setSaved] = useState(false);
  const editButton = useRef(null);
  const fileInput = useRef(null);
  const { username, displayName, bio, photo } = draft ?? profile;

  function finish(saved) {
    setDraft(null);
    setProblem('');
    setSaved(saved);
    requestAnimationFrame(() => editButton.current?.focus({ preventScroll: true }));
  }

  async function choosePhoto(event) {
    const [file] = event.target.files;
    if (!file) return;
    event.target.value = '';
    setPending(true);
    setProblem('');
    try {
      const photo = await readPhoto(file);
      setDraft({ ...draft, photo });
    } catch (error) {
      setProblem(error.message);
    } finally {
      setPending(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const changes = {};
    if (displayName !== profile.displayName) changes.displayName = displayName;
    if (bio !== profile.bio) changes.bio = bio;
    if (photo !== profile.photo) changes.photo = photo;
    if (!Object.keys(changes).length) return finish(false);
    setPending(true);
    setProblem('');
    try {
      await save(changes);
      finish(true);
    } catch (error) {
      if (error.sessionExpired) onExpired();
      else setProblem(error.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="quartel-file profile__file">
      <div className="profile__portrait">
        <div className="quartel-art profile__art">
          <Avatar name={displayName || username} photo={photo} />
        </div>
        {draft && (
          <div className="profile__photo">
            <input
              type="file"
              hidden
              ref={fileInput}
              accept="image/jpeg,image/png,image/webp"
              onChange={choosePhoto}
            />
            <button
              type="button"
              className="text-button"
              disabled={pending}
              onClick={() => fileInput.current.click()}
            >
              {photo ? 'Trocar foto' : 'Adicionar foto'}
            </button>
            {photo && (
              <button
                type="button"
                className="text-button"
                disabled={pending}
                onClick={() => {
                  setDraft({ ...draft, photo: null });
                  setProblem('');
                }}
              >
                Remover foto
              </button>
            )}
            <p className="field__hint">{photoHint}</p>
          </div>
        )}
      </div>
      <div className="quartel-file__body profile__info">
        {draft ? (
          <form onSubmit={submit}>
            <fieldset disabled={pending}>
              <legend className="sr-only">Editar perfil de @{username}</legend>
              <label className="field">
                <span>Nome de exibição</span>
                <input
                  autoFocus
                  maxLength={60}
                  value={displayName ?? ''}
                  placeholder={username}
                  onChange={(event) => setDraft({ ...draft, displayName: event.target.value })}
                />
              </label>
              <label className="field">
                <span>Biografia</span>
                <textarea
                  rows={3}
                  maxLength={280}
                  value={bio ?? ''}
                  onChange={(event) => setDraft({ ...draft, bio: event.target.value })}
                />
                <span className="field__hint">{bio?.length ?? 0}/280</span>
              </label>
              {problem && (
                <p role="alert" className="field__error">
                  {problem}
                </p>
              )}
              <div className="quartel-file__actions">
                <button type="submit" className="button button--red">
                  Salvar alterações
                </button>
                <button type="button" className="text-button" onClick={() => finish(false)}>
                  Cancelar
                </button>
              </div>
            </fieldset>
          </form>
        ) : (
          <>
            <div>
              <h2 className="quartel-file__name">{displayName || username}</h2>
              <p className="profile__username">@{username}</p>
            </div>
            {bio && <p className="profile__bio">{bio}</p>}
            <div className="quartel-file__actions">
              <button
                ref={editButton}
                className="button button--red"
                type="button"
                onClick={() => {
                  setDraft(profile);
                  setSaved(false);
                }}
              >
                Editar perfil
              </button>
              <button className="text-button quartel-remove" type="button" onClick={onSignOut}>
                Sair da conta
              </button>
            </div>
          </>
        )}
        <p className="profile__status" role="status">
          {pending ? 'Processando…' : saved ? 'Perfil atualizado.' : ''}
        </p>
      </div>
    </article>
  );
}

export function ProfilePage({
  session,
  headingRef,
  onLink,
  onReturnToTeam,
  onLogin,
  onSignOut,
  onExpire,
  profile,
  loadError,
  retry,
  save,
}) {
  return (
    <>
      <QuartelHeader onLink={onLink}>
        <a className="text-button profile__back" href="/equipe" onClick={onReturnToTeam}>
          <span aria-hidden="true">←</span> Voltar ao Quartel
        </a>
      </QuartelHeader>
      <main className="quartel profile" id="conteudo" tabIndex={-1}>
        <QuartelBanner headingRef={headingRef} image="/images/home/nycatnight.jpg">
          Meu perfil
        </QuartelBanner>
        <div className="quartel-workspace">
          {!session ? (
            <div className="quartel-state">
              <h2>Entre para ver seu perfil.</h2>
              <button id="quartel-enter" type="button" className="button button--red" onClick={onLogin}>
                Entrar
              </button>
            </div>
          ) : profile ? (
            <ProfileDetails
              profile={profile}
              save={save}
              onExpired={() => onExpire(session.token)}
              onSignOut={onSignOut}
            />
          ) : (
            <div className="quartel-state">
              <p role="status">{loadError || 'Carregando perfil…'}</p>
              <div className="quartel-file__actions">
                {loadError && (
                  <button type="button" className="button" onClick={retry}>
                    Tentar novamente
                  </button>
                )}
                <button className="text-button quartel-remove" type="button" onClick={onSignOut}>
                  Sair da conta
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
