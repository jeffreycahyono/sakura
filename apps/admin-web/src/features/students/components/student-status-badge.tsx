import type { BookLanguage, ClassType, StudentStatus } from '@sakura/shared';
import { Badge } from '@sakura/ui';
import {
  getBookLanguageShortLabel,
  getGradePillStyle,
  getStudentStatusBadgeVariant,
  getStudentStatusLabel,
} from '../view-models';

export function StudentStatusBadge({ status }: { status: StudentStatus }) {
  return <Badge variant={getStudentStatusBadgeVariant(status)}>{getStudentStatusLabel(status)}</Badge>;
}

export function SakamotoGradePill({
  name,
  colorHex,
}: {
  name: string;
  colorHex: string | null | undefined;
}) {
  const style = getGradePillStyle(colorHex);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
      style={style}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: style.color }}
        aria-hidden="true"
      />
      {name}
    </span>
  );
}

export function BookLanguageBadge({ language }: { language: BookLanguage }) {
  return <Badge variant="outline">{getBookLanguageShortLabel(language)}</Badge>;
}

export function ClassTypeBadge({ classType }: { classType: ClassType }) {
  if (classType === 'HAPPY_HOUR') {
    return <Badge variant="warning">Happy Hour</Badge>;
  }
  return <Badge variant="neutral">Reguler</Badge>;
}
