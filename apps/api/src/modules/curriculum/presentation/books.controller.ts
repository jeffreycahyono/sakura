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
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  bulkDeleteBooksSchema,
  createBookSchema,
  importCurriculumCatalogSchema,
  listBooksQuerySchema,
  syncCurriculumGoogleSheetSchema,
  updateBookSchema,
  uuidParamSchema,
  type BookDetailDto,
  type BulkDeleteBooksInput,
  type BulkDeleteBooksResponse,
  type CreateBookInput,
  type ImportCurriculumCatalogCommitResponse,
  type ImportCurriculumCatalogInput,
  type ImportCurriculumCatalogPreviewResponse,
  type ListBooksQuery,
  type PaginatedBooksResponse,
  type SyncCurriculumGoogleSheetInput,
  type UpdateBookInput,
} from '@sakura/shared';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { BooksService } from '../application/books.service';
import { CurriculumImportService } from '../application/curriculum-import.service';

@ApiTags('Curriculum Books')
@Controller('api/v1/curriculum/books')
export class BooksController {
  constructor(
    @Inject(BooksService) private readonly booksService: BooksService,
    @Inject(CurriculumImportService) private readonly importService: CurriculumImportService,
  ) {}

  @Get()
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Daftar katalog buku modul Sakamoto lintas cabang' })
  async list(
    @Actor() actor: ActorContext,
    @Query(new ZodValidationPipe(listBooksQuerySchema)) query: ListBooksQuery,
  ): Promise<PaginatedBooksResponse> {
    return this.booksService.list(actor, query);
  }

  @Post('import-tsv/preview')
  @HttpCode(200)
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Pratinjau (dry-run) impor dual-TSV MASTER BUKU + MASTER MATERI' })
  async previewImportTsv(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(importCurriculumCatalogSchema)) body: ImportCurriculumCatalogInput,
  ): Promise<ImportCurriculumCatalogPreviewResponse> {
    return this.importService.previewTsv(actor, body);
  }

  @Post('import-tsv/commit')
  @HttpCode(200)
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Simpan hasil impor dual-TSV MASTER BUKU + MASTER MATERI' })
  async commitImportTsv(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(importCurriculumCatalogSchema)) body: ImportCurriculumCatalogInput,
  ): Promise<ImportCurriculumCatalogCommitResponse> {
    return this.importService.commitTsv(actor, body);
  }

  @Post('sync-google-sheet/preview')
  @HttpCode(200)
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({
    summary: 'Pratinjau sinkronisasi satu-klik dari Google Sheet MASTER BUKU & MASTER MATERI beserta saran auto-fix',
  })
  async previewSyncGoogleSheet(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(syncCurriculumGoogleSheetSchema))
    body: SyncCurriculumGoogleSheetInput,
  ): Promise<ImportCurriculumCatalogPreviewResponse> {
    return this.importService.previewGoogleSheet(actor, body);
  }

  @Post('sync-google-sheet/commit')
  @HttpCode(200)
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({
    summary: 'Jalankan sinkronisasi satu-klik dari Google Sheet MASTER BUKU & MASTER MATERI',
  })
  async commitSyncGoogleSheet(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(syncCurriculumGoogleSheetSchema))
    body: SyncCurriculumGoogleSheetInput,
  ): Promise<ImportCurriculumCatalogCommitResponse> {
    return this.importService.commitGoogleSheet(actor, body);
  }

  @Post('bulk-delete')
  @HttpCode(200)
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Hapus beberapa buku sekaligus (melewati buku yang masih dipakai siswa)' })
  async bulkDelete(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(bulkDeleteBooksSchema)) body: BulkDeleteBooksInput,
  ): Promise<BulkDeleteBooksResponse> {
    return this.booksService.bulkDelete(actor, body);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Detail buku beserta daftar isi submateri lengkap' })
  async getById(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<BookDetailDto> {
    return this.booksService.getById(actor, params.id);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Tambah buku baru ke katalog kurikulum pusat' })
  async create(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(createBookSchema)) body: CreateBookInput,
  ): Promise<BookDetailDto> {
    return this.booksService.create(actor, body);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Perbarui metadata buku kurikulum' })
  async update(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Body(new ZodValidationPipe(updateBookSchema)) body: UpdateBookInput,
  ): Promise<BookDetailDto> {
    return this.booksService.update(actor, params.id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Hapus buku yang belum direferensikan oleh data siswa' })
  async delete(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<void> {
    await this.booksService.delete(actor, params.id);
  }
}
