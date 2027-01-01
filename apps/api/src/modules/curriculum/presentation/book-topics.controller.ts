import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  bookIdParamsSchema,
  bookTopicParamsSchema,
  bulkReplaceBookTopicsSchema,
  createBookTopicSchema,
  lookupBookTopicsQuerySchema,
  updateBookTopicSchema,
  type BookTopicDto,
  type BulkReplaceBookTopicsInput,
  type CreateBookTopicInput,
  type LookupBookTopicsQuery,
  type LookupBookTopicsResponse,
  type UpdateBookTopicInput,
} from '@sakura/shared';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { BookTopicsService } from '../application/book-topics.service';

@ApiTags('Curriculum Book Topics')
@Controller('api/v1/curriculum/books/:bookId/topics')
export class BookTopicsController {
  constructor(
    @Inject(BookTopicsService)
    private readonly topicsService: BookTopicsService,
  ) {}

  @Get()
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Daftar submateri (daftar isi) sebuah buku secara berurutan' })
  async list(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(bookIdParamsSchema)) params: { bookId: string },
  ): Promise<BookTopicDto[]> {
    return this.topicsService.list(actor, params.bookId);
  }

  @Get('lookup')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({
    summary: 'Cari otomatis submateri berdasarkan rentang halaman buku (digunakan log sesi guru)',
  })
  async lookup(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(bookIdParamsSchema)) params: { bookId: string },
    @Query(new ZodValidationPipe(lookupBookTopicsQuerySchema)) query: LookupBookTopicsQuery,
  ): Promise<LookupBookTopicsResponse> {
    return this.topicsService.lookup(actor, params.bookId, query);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Tambah submateri baru pada buku' })
  async create(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(bookIdParamsSchema)) params: { bookId: string },
    @Body(new ZodValidationPipe(createBookTopicSchema)) body: CreateBookTopicInput,
  ): Promise<BookTopicDto> {
    return this.topicsService.create(actor, params.bookId, body);
  }

  @Put()
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Ganti seluruh daftar isi submateri buku secara atomik' })
  async replaceAll(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(bookIdParamsSchema)) params: { bookId: string },
    @Body(new ZodValidationPipe(bulkReplaceBookTopicsSchema)) body: BulkReplaceBookTopicsInput,
  ): Promise<BookTopicDto[]> {
    return this.topicsService.replaceAll(actor, params.bookId, body);
  }

  @Patch(':topicId')
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Perbarui submateri pada buku' })
  async update(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(bookTopicParamsSchema))
    params: { bookId: string; topicId: string },
    @Body(new ZodValidationPipe(updateBookTopicSchema)) body: UpdateBookTopicInput,
  ): Promise<BookTopicDto> {
    return this.topicsService.update(actor, params.bookId, params.topicId, body);
  }

  @Delete(':topicId')
  @HttpCode(204)
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Hapus submateri dari buku' })
  async delete(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(bookTopicParamsSchema))
    params: { bookId: string; topicId: string },
  ): Promise<void> {
    await this.topicsService.delete(actor, params.bookId, params.topicId);
  }
}
