import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import NotFoundPage from "../../app/NotFoundPage";
import { paths } from "../../app/paths";
import { loadSession, RoomProvider, savedName } from "../../net";
import { usePageTitle } from "../../shared/hooks/usePageTitle";
import { t, useLanguage } from "../../shared/i18n";
import { LESSONS, type Lesson } from "./lessons";
import { LessonTable } from "./LessonTable";
import { PracticeRoom } from "./practice";

/** `/learn/:lesson`: a lesson at the table. It all runs in the browser, with no server. */
export default function LessonPage() {
  const { lesson: id } = useParams<{ lesson: string }>();
  const [round, setRound] = useState(0);
  const lesson = LESSONS.find((l) => l.id === id);
  if (!lesson) return <NotFoundPage />;
  // Another lesson, or the same one again, is a table laid anew.
  return <LessonRoom key={`${lesson.id}-${round}`} lesson={lesson} onRestart={() => setRound(round + 1)} />;
}

function LessonRoom({ lesson, onRestart }: Readonly<{ lesson: Lesson; onRestart: () => void }>) {
  useLanguage();
  usePageTitle(t(lesson.title));
  const navigate = useNavigate();
  const [client] = useState(() =>
    new PracticeRoom({ setup: lesson.setup, opponentTurns: lesson.opponentTurns, names: { you: loadSession()?.name ?? savedName() ?? t("learn.guest"), opponent: "Rex" } }).createClient(),
  );

  return (
    <RoomProvider client={client} inviteCode={client.inviteCode}>
      <LessonTable lesson={lesson} onRestart={onRestart} onExit={() => navigate(paths.learn)} />
    </RoomProvider>
  );
}
