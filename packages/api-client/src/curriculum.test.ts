import { describe, expect, it, vi } from 'vitest';
import { createSakuraApiClient } from './organization.js';

const BOOK_ID = '44444444-4444-4444-8444-444444444444';
const GRADE_ID = '22222222-2222-4222-8222-222222222222';
const TOPIC_ID = '55555555-5555-4555-8555-555555555555';

describe('api-client curriculum module (Option B)', () => {
  it('calls listBooks with bookLanguage and search params', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: [
            {
              id: BOOK_ID,
              curriculumGradeId: GRADE_ID,
              curriculumGradeCode: 'SD_G4',
              curriculumGradeName: 'Grade 4',
              schoolLevel: 'SD',
              curriculumGradeOrder: 4,
              curriculumGradeColorHex: '#EAB308',
              bookLanguage: 'EN',
              bookCode: 'DEC-01',
              subjectPrefix: 'DEC',
              serialNumber: 1,
              title: 'DECIMALS-01',
              category: 'REGULAR',
              isStarBook: false,
              hasEhbTest: true,
              totalPages: 36,
              sequenceOrder: 12,
              notes: null,
              isActive: true,
              topicsCount: 9,
              ehbTopicsCount: 1,
              createdAt: '2026-01-01T00:00:00.000Z',
              updatedAt: '2026-01-01T00:00:00.000Z',
            },
          ],
          meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const client = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl });
    const res = await client.curriculum.listBooks({ bookLanguage: 'EN', search: 'DEC' });
    expect(res.data[0]?.bookCode).toBe('DEC-01');
    const [url] = fetchImpl.mock.calls[0] as [string];
    expect(url).toContain('bookLanguage=EN');
  });

  it('calls lookupTopics with Option B schema', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          bookId: BOOK_ID,
          bookCode: 'DEC-01',
          bookTitle: 'DECIMALS-01',
          bookLanguage: 'EN',
          effectivePageStart: 1,
          effectivePageEnd: 7,
          includesEhbSection: false,
          matchedTopics: [
            {
              id: TOPIC_ID,
              topicNumber: 1,
              title: 'Lesson <1> Introduction to Decimals',
              startPage: 1,
              endPage: 7,
              topicKind: 'MATERI',
              isEhbSection: false,
              notes: null,
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const client = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl });
    const res = await client.curriculum.lookupTopics(BOOK_ID, { pageStart: 1, pageEnd: 7 });
    expect(res.matchedTopics[0]?.title).toContain('Decimals');
  });
});
