import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  aiSuggestMappingInputSchema,
  extractSyncSourceInputSchema,
  googleSheetInspectInputSchema,
  studentSyncCommitInputSchema,
  studentSyncPreviewInputSchema,
  upsertStudentSyncProfileSchema,
  type AiSuggestMappingInput,
  type AiSuggestMappingResponse,
  type ExtractSyncSourceResponse,
  type GoogleSheetInspectInput,
  type GoogleSheetInspectResponse,
  type StudentSyncCapabilitiesResponse,
  type StudentSyncCommitInput,
  type StudentSyncCommitResponse,
  type StudentSyncPreviewInput,
  type StudentSyncPreviewResponse,
  type StudentSyncProfileDto,
  type StudentSyncProfileWithRunsResponse,
  type UpsertStudentSyncProfileInput,
} from '@sakura/shared';
import type { FastifyRequest } from 'fastify';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
import { ValidationDomainError } from '../../../common/errors/domain.error';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { StudentSyncService } from '../application/student-sync.service';
import { MAX_SYNC_UPLOAD_BYTES } from '../infrastructure/spreadsheet-parser';

@ApiTags('Student Sync')
@Controller('api/v1/students/sync')
export class StudentSyncController {
  constructor(@Inject(StudentSyncService) private readonly syncService: StudentSyncService) {}

  @Get('capabilities')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Status integrasi Google Sheets & Asisten AI' })
  async getCapabilities(): Promise<StudentSyncCapabilitiesResponse> {
    return this.syncService.getCapabilities();
  }

  @Get('profile')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Profil pemetaan sheet cabang & riwayat sinkronisasi terakhir' })
  async getProfile(
    @Actor() actor: ActorContext,
    @Query('branchId') branchId?: string,
  ): Promise<StudentSyncProfileWithRunsResponse> {
    return this.syncService.getProfileWithRuns(actor, branchId);
  }

  @Put('profile')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Simpan profil Google Sheet & pemetaan kolom cabang' })
  async saveProfile(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(upsertStudentSyncProfileSchema)) body: UpsertStudentSyncProfileInput,
  ): Promise<StudentSyncProfileDto> {
    return this.syncService.saveProfile(actor, body);
  }

  @Post('google-sheet/inspect')
  @HttpCode(HttpStatus.OK)
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Periksa metadata & daftar tab Google Sheet (read-only)' })
  async inspectGoogleSheet(
    @Body(new ZodValidationPipe(googleSheetInspectInputSchema)) body: GoogleSheetInspectInput,
  ): Promise<GoogleSheetInspectResponse> {
    return this.syncService.inspectGoogleSheet(body.url);
  }

  @Post('extract')
  @HttpCode(HttpStatus.OK)
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiConsumes('application/json', 'multipart/form-data')
  @ApiOperation({ summary: 'Ekstrak tabel dari Google Sheet, file (.xlsx/.csv/.tsv), atau copy-paste' })
  async extract(
    @Actor() actor: ActorContext,
    @Req() req: FastifyRequest,
  ): Promise<ExtractSyncSourceResponse> {
    if (req.isMultipart()) {
      let branchId: string | undefined;
      let sheetName: string | undefined;
      let headerRowIndex: number | undefined;
      let fileBuffer: Buffer | null = null;
      let filename = 'upload.csv';

      const parts = req.parts();
      for await (const part of parts) {
        if (part.type === 'file') {
          if (part.fieldname !== 'file') {
            part.file.resume();
            continue;
          }
          filename = part.filename || 'upload.csv';
          const chunks: Buffer[] = [];
          let totalBytes = 0;
          for await (const chunk of part.file) {
            const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
            totalBytes += buf.byteLength;
            if (totalBytes > MAX_SYNC_UPLOAD_BYTES) {
              throw new ValidationDomainError(
                'SYNC_FILE_TOO_LARGE',
                `Ukuran file melebihi batas maksimal ${Math.round(MAX_SYNC_UPLOAD_BYTES / (1024 * 1024))} MB.`,
              );
            }
            chunks.push(buf);
          }
          fileBuffer = Buffer.concat(chunks);
        } else {
          const val = typeof part.value === 'string' ? part.value.trim() : '';
          if (part.fieldname === 'branchId' && val) branchId = val;
          else if (part.fieldname === 'sheetName' && val) sheetName = val;
          else if (part.fieldname === 'headerRowIndex' && val) {
            const parsedNum = Number(val);
            if (Number.isInteger(parsedNum) && parsedNum >= 1 && parsedNum <= 20) {
              headerRowIndex = parsedNum;
            }
          }
        }
      }

      if (!fileBuffer) {
        throw new ValidationDomainError('SYNC_FILE_REQUIRED', 'Field berkas "file" wajib disertakan.');
      }

      return this.syncService.extractFile(actor, {
        branchId,
        buffer: fileBuffer,
        filename,
        sheetName,
        headerRowIndex,
      });
    }

    const parsed = extractSyncSourceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ValidationDomainError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Payload ekstraksi data tidak valid.',
      );
    }
    return this.syncService.extractJson(actor, parsed.data);
  }

  @Post('ai-suggest-mapping')
  @HttpCode(HttpStatus.OK)
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Minta bantuan Asisten AI mendeteksi pemetaan kolom sheet' })
  async suggestMapping(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(aiSuggestMappingInputSchema)) body: AiSuggestMappingInput,
  ): Promise<AiSuggestMappingResponse> {
    return this.syncService.suggestMappingWithAi(actor, body);
  }

  @Post('preview')
  @HttpCode(HttpStatus.OK)
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Simulasi diff, auto-fix, validasi, & deteksi konflik sebelum commit' })
  async preview(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(studentSyncPreviewInputSchema)) body: StudentSyncPreviewInput,
  ): Promise<StudentSyncPreviewResponse> {
    return this.syncService.preview(actor, body);
  }

  @Post('commit')
  @HttpCode(HttpStatus.OK)
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Terapkan hasil sinkronisasi siswa secara transaksional per baris' })
  async commit(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(studentSyncCommitInputSchema)) body: StudentSyncCommitInput,
  ): Promise<StudentSyncCommitResponse> {
    return this.syncService.commit(actor, body);
  }
}
