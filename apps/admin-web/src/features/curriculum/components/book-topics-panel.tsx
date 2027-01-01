import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight } from 'lucide-react';
import { Badge, Button, ErrorState, Skeleton } from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { extractErrorMessage } from '../../organization/view-models';
import {
  formatPageRange,
  getBookTopicKindBadgeVariant,
  getBookTopicKindLabel,
} from '../view-models';

export interface BookTopicsPreviewProps {
  bookId: string;
  bookCode: string;
}

export function BookTopicsPreview({ bookId, bookCode }: BookTopicsPreviewProps) {
  const topicsQuery = useQuery({
    queryKey: queryKeys.curriculum.topics(bookId),
    queryFn: () => sakuraApi.curriculum.listTopics(bookId),
    staleTime: 30_000,
  });

  if (topicsQuery.isLoading) {
    return (
      <div className="space-y-1.5 py-2">
        <Skeleton className="h-7 w-full" />
        <Skeleton className="h-7 w-4/5" />
      </div>
    );
  }

  if (topicsQuery.isError) {
    return (
      <ErrorState
        message={extractErrorMessage(topicsQuery.error, 'Gagal memuat daftar materi.')}
        onRetry={() => void topicsQuery.refetch()}
      />
    );
  }

  const topics = topicsQuery.data ?? [];

  if (topics.length === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-dashed border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-xs text-[var(--muted-foreground)]">
        <span>Belum ada daftar materi untuk buku {bookCode}.</span>
        <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
          <Link to={`/curriculum/books/${bookId}`}>
            Kelola Materi
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
        <span>Daftar Materi ({topics.length} bab)</span>
        <Link
          to={`/curriculum/books/${bookId}`}
          className="inline-flex items-center gap-1 font-medium normal-case tracking-normal text-[var(--primary)] hover:underline"
        >
          <span>Buka Detail &amp; Editor</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
      <div className="divide-y divide-[var(--border)] overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)]">
        {topics.map((topic) => (
          <div
            key={topic.id}
            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
          >
            <div className="flex min-w-0 flex-1 items-start gap-2">
              <span className="w-6 shrink-0 tabular-nums text-[var(--muted-foreground)]">
                {topic.topicNumber}.
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-[var(--foreground)]">{topic.title}</span>
                  <Badge variant={getBookTopicKindBadgeVariant(topic.topicKind)}>
                    {getBookTopicKindLabel(topic.topicKind)}
                  </Badge>
                </div>
                {topic.notes && (
                  <div className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                    {topic.notes}
                  </div>
                )}
              </div>
            </div>
            <span className="shrink-0 tabular-nums text-[var(--muted-foreground)]">
              {formatPageRange(topic.startPage, topic.endPage)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
