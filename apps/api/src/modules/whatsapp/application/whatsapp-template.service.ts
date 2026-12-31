import { Inject, Injectable } from '@nestjs/common';
import {
  extractTemplateVariables,
  renderWhatsappTemplate,
  type CreateWhatsappTemplateInput,
  type ListWhatsappTemplatesQuery,
  type PreviewWhatsappTemplateInput,
  type PreviewWhatsappTemplateResponse,
  type UpdateWhatsappTemplateInput,
  type WhatsappTemplateDto,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import { ForbiddenDomainError } from '../../../common/errors/domain.error';
import {
  WhatsappTemplateNotFoundError,
  WhatsappTemplateSystemLockedError,
} from '../domain/whatsapp.errors';
import { assertWhatsappBranchAccess, isGlobalWhatsappRole } from '../domain/whatsapp.policies';
import { WHATSAPP_REPOSITORY, type WhatsappRepository } from '../domain/whatsapp.repositories';
import { mapTemplateToDto } from '../presentation/whatsapp.mappers';

@Injectable()
export class WhatsappTemplateService {
  constructor(@Inject(WHATSAPP_REPOSITORY) private readonly repo: WhatsappRepository) {}

  async list(
    actor: ActorContext,
    query: ListWhatsappTemplatesQuery,
  ): Promise<WhatsappTemplateDto[]> {
    const rows = await this.repo.listTemplates(actor, query);
    return rows.map(mapTemplateToDto);
  }

  async create(
    actor: ActorContext,
    input: CreateWhatsappTemplateInput,
  ): Promise<WhatsappTemplateDto> {
    let targetBranchId: string | null = input.branchId ?? null;
    if (actor.role === 'BRANCH_ADMIN') {
      targetBranchId = actor.branchId;
    } else if (targetBranchId !== null) {
      assertWhatsappBranchAccess(actor, targetBranchId);
    }

    const variables = extractTemplateVariables(input.body);
    const created = await this.repo.createTemplate(actor, {
      branchId: targetBranchId,
      code: input.code,
      name: input.name,
      category: input.category,
      language: input.language,
      body: input.body,
      variables,
      isActive: input.isActive,
      createdByUserId: actor.userId,
    });
    return mapTemplateToDto(created);
  }

  async update(
    actor: ActorContext,
    id: string,
    input: UpdateWhatsappTemplateInput,
  ): Promise<WhatsappTemplateDto> {
    const existing = await this.repo.findTemplateById(actor, id);
    if (!existing) {
      throw new WhatsappTemplateNotFoundError(id);
    }
    if (existing.branchId === null && !isGlobalWhatsappRole(actor)) {
      throw new ForbiddenDomainError(
        'WA_TEMPLATE_GLOBAL_FORBIDDEN',
        'Hanya Owner atau Super Admin yang dapat mengubah template global.',
      );
    }
    if (existing.branchId !== null) {
      assertWhatsappBranchAccess(actor, existing.branchId);
    }

    const updated = await this.repo.updateTemplate(actor, id, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.language !== undefined ? { language: input.language } : {}),
      ...(input.body !== undefined
        ? { body: input.body, variables: extractTemplateVariables(input.body) }
        : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      updatedByUserId: actor.userId,
    });
    return mapTemplateToDto(updated);
  }

  async remove(actor: ActorContext, id: string): Promise<void> {
    const existing = await this.repo.findTemplateById(actor, id);
    if (!existing) {
      throw new WhatsappTemplateNotFoundError(id);
    }
    if (existing.isSystem) {
      throw new WhatsappTemplateSystemLockedError();
    }
    if (existing.branchId === null && !isGlobalWhatsappRole(actor)) {
      throw new ForbiddenDomainError(
        'WA_TEMPLATE_GLOBAL_FORBIDDEN',
        'Hanya Owner atau Super Admin yang dapat menghapus template global.',
      );
    }
    if (existing.branchId !== null) {
      assertWhatsappBranchAccess(actor, existing.branchId);
    }
    await this.repo.deleteTemplate(actor, id);
  }

  async preview(
    actor: ActorContext,
    id: string,
    input: PreviewWhatsappTemplateInput,
  ): Promise<PreviewWhatsappTemplateResponse> {
    const template = await this.repo.findTemplateById(actor, id);
    if (!template) {
      throw new WhatsappTemplateNotFoundError(id);
    }

    const vars: Record<string, string> = {
      portal_url: process.env.PARENTS_PWA_PUBLIC_URL?.trim() || 'http://localhost:5174',
    };

    const parentInfo = input.parentMemberId
      ? await this.repo.findParentMemberById(actor, input.parentMemberId)
      : input.parentId
        ? await this.repo.findParentById(actor, input.parentId)
        : null;

    if (parentInfo) {
      vars.parent_name = parentInfo.userFullName;
      vars.phone_whatsapp = parentInfo.phoneWhatsapp;
      vars.branch_name = parentInfo.branchName;
      vars.branch_code = parentInfo.branchCode;
      vars.admin_phone = parentInfo.branchPhoneWhatsapp ?? '-';
      vars.student_names =
        parentInfo.children.length > 0
          ? parentInfo.children.map((c) => c.fullName).join(', ')
          : 'Ananda';
    } else if (input.branchId) {
      const branches = await this.repo.listAccessibleBranches(actor);
      const branch = branches.find((b) => b.id === input.branchId);
      if (branch) {
        vars.branch_name = branch.name;
        vars.branch_code = branch.code;
        vars.admin_phone = branch.phoneWhatsapp ?? '-';
      }
    }

    if (input.variables) {
      for (const [k, v] of Object.entries(input.variables)) {
        if (v.trim().length > 0) {
          vars[k] = v;
        }
      }
    }

    const { rendered, missingVariables } = renderWhatsappTemplate(template.body, vars);
    return {
      rendered,
      variablesUsed: vars,
      missingVariables,
    };
  }
}
