import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  createWhatsappTemplateSchema,
  listWhatsappTemplatesQuerySchema,
  previewWhatsappTemplateSchema,
  updateWhatsappTemplateSchema,
  uuidParamSchema,
  type CreateWhatsappTemplateInput,
  type ListWhatsappTemplatesQuery,
  type PreviewWhatsappTemplateInput,
  type PreviewWhatsappTemplateResponse,
  type UpdateWhatsappTemplateInput,
  type WhatsappTemplateDto,
} from '@sakura/shared';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { WhatsappTemplateService } from '../application/whatsapp-template.service';

@ApiTags('WhatsApp Templates')
@Controller('api/v1/whatsapp/templates')
@Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
export class WhatsappTemplatesController {
  constructor(
    @Inject(WhatsappTemplateService) private readonly templateService: WhatsappTemplateService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Daftar template pesan WhatsApp (global & cabang)' })
  async list(
    @Actor() actor: ActorContext,
    @Query(new ZodValidationPipe(listWhatsappTemplatesQuerySchema)) query: ListWhatsappTemplatesQuery,
  ): Promise<WhatsappTemplateDto[]> {
    return this.templateService.list(actor, query);
  }

  @Post()
  @ApiOperation({ summary: 'Buat template pesan WhatsApp baru' })
  async create(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(createWhatsappTemplateSchema)) body: CreateWhatsappTemplateInput,
  ): Promise<WhatsappTemplateDto> {
    return this.templateService.create(actor, body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Perbarui template pesan WhatsApp' })
  async update(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Body(new ZodValidationPipe(updateWhatsappTemplateSchema)) body: UpdateWhatsappTemplateInput,
  ): Promise<WhatsappTemplateDto> {
    return this.templateService.update(actor, params.id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Hapus template non-sistem WhatsApp' })
  async remove(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<void> {
    await this.templateService.remove(actor, params.id);
  }

  @Post(':id/preview')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Pratinjau interpolasi variabel template WhatsApp' })
  async preview(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Body(new ZodValidationPipe(previewWhatsappTemplateSchema)) body: PreviewWhatsappTemplateInput,
  ): Promise<PreviewWhatsappTemplateResponse> {
    return this.templateService.preview(actor, params.id, body);
  }
}
