import { useState, useEffect, useRef } from 'react';
import { canRead } from '../comic/buildComicPages.js';
import { getHistory, submitAttempt } from '../services/missionApi.js';

export function useMissionAttempt({ mission, session, result, onRetry, onExpire, draft, onDraftRead }) {
  const [stage, setStage] = useState(draft ? 'select' : 'brief');
  const [ids, setIds] = useState(draft?.ids ?? []);
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState('');
  const operation = useRef(null);
  const submission = useRef(draft?.requestId ?? null);

  const selectedIds = (result?.team ?? [])
    .filter((member) => ids.includes(member.id))
    .map((member) => member.id);

  useEffect(() => () => operation.current?.abort(), []);
  useEffect(() => {
    if (draft) onDraftRead();
  }, [draft, onDraftRead]);

  function toggle(id) {
    setIds(selectedIds.includes(id) ? selectedIds.filter((value) => value !== id) : [...selectedIds, id]);
    submission.current = null;
    setProblem('');
  }

  function navigate(next) {
    setStage(next);
    setProblem('');
  }

  function openReport(saved, next) {
    setReport(saved);
    navigate(next);
  }

  function retry() {
    submission.current = null;
    setIds(report.members?.map((hero) => hero.id) ?? []);
    navigate('select');
  }

  async function load(action) {
    const submit = action === 'submit';
    if (operation.current) return;
    const controller = new AbortController();
    operation.current = controller;
    setPending(true);
    setProblem('');
    try {
      const options = { token: session.token, signal: controller.signal };

      if (submit) submission.current ??= crypto.randomUUID();
      const response = submit
        ? await submitAttempt(mission.id, { requestId: submission.current, memberIds: selectedIds }, options)
        : await getHistory(mission.id, options);
      if (controller.signal.aborted) return;
      if (submit) {
        submission.current = null;
        setReport(response.report);
        setStage(canRead(response.report) ? 'story' : 'report');
      } else {
        setHistory(response.history);
        setStage('history');
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error.sessionExpired)
        onExpire(
          session.token,
          submit
            ? { type: 'mission', missionId: mission.id, ids: selectedIds, requestId: submission.current }
            : undefined,
        );
      else {
        setProblem(error.message);
        if (error.status === 409) {
          submission.current = null;
          await onRetry();
        }
      }
    } finally {
      operation.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return {
    stage,
    report,
    history,
    pending,
    problem,
    selectedIds,
    toggle,
    retry,
    navigate,
    openReport,
    submit: () => load('submit'),
    loadHistory: () => load('history'),
  };
}
