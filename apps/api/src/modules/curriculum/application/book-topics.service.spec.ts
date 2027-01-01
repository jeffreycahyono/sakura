import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import type {
  BookDetailEntity,
  BookRepository,
  BookTopicRepository,
} from '../domain/curriculum.repositories';
import { BookTopicsService } from './book-topics.service';

const TEACHER_ACTOR: ActorContext = {
  userId: '11111111-1111-4111-8111-111111111111',
  role: 'TEACHER',
  branchId: '22222222-2222-4222-8222-222222222222',
  impersonatedByUserId: null,
};

const BOOK: BookDetailEntity = {
  id: '44444444-4444-4444-8444-444444444444',
  curriculumGradeId: '33333333-3333-4333-8333-333333333333',
  curriculumGradeCode: 'SD_G1',
  curriculumGradeName: 'Grade 1',
  schoolLevel: 'SD',
  curriculumGradeOrder: 1,
  curriculumGradeColorHex: '#22C55E',
  bookLanguage: 'EN',
  bookCode: 'WHN-01',
  subjectPrefix: 'WHN',
  serialNumber: 1,
  title: 'WHOLE NUMBERS-01',
  category: 'REGULAR',
  isStarBook: false,
  hasEhbTest: true,
  totalPages: 37,
  sequenceOrder: 1,
  notes: null,
  isActive: true,
  topicsCount: 2,
  ehbTopicsCount: 1,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-01T00:00:00Z'),
  topics: [
    {
      id: 't-1',
      bookId: '44444444-4444-4444-8444-444444444444',
      topicNumber: 1,
      title: 'Numbers 0 - 10',
      startPage: 1,
      endPage: 36,
      topicKind: 'MATERI',
      isEhbSection: false,
      notes: null,
      createdAt: new Date('2026-01-01T00:00:00Z'),
    },
    {
      id: 't-2',
      bookId: '44444444-4444-4444-8444-444444444444',
      topicNumber: 2,
      title: 'Achievement Test',
      startPage: 37,
      endPage: 37,
      topicKind: 'EHB',
      isEhbSection: true,
      notes: 'Final',
      createdAt: new Date('2026-01-01T00:00:00Z'),
    },
  ],
};

describe('BookTopicsService', () => {
  it('looks up Option B single-title topics and flags EHB', async () => {
    const bookRepo = {
      findById: vi.fn().mockResolvedValue(BOOK),
    } as unknown as BookRepository;
    const topicRepo = {} as unknown as BookTopicRepository;

    const service = new BookTopicsService(bookRepo, topicRepo);
    const res = await service.lookup(TEACHER_ACTOR, BOOK.id, {
      pageStart: 35,
      pageEnd: 37,
    });

    expect(res.matchedTopics.map((t) => t.title)).toEqual([
      'Numbers 0 - 10',
      'Achievement Test',
    ]);
    expect(res.includesEhbSection).toBe(true);
    expect(res.bookLanguage).toBe('EN');
  });
});
