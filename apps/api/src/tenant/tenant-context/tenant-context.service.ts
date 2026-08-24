import { ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class TenantContextService {
  getTenantId(user: any): string {
    const membership = user.memberships?.find(
      (membership: any) => membership.role?.type === 'TENANT',
    );

    if (!membership) {
      throw new ForbiddenException('User does not belong to a tenant');
    }

    return membership.tenantId;
  }

  getMembership(user: any) {
    const membership = user.memberships?.find(
      (membership: any) => membership.role?.type === 'TENANT',
    );

    if (!membership) {
      throw new ForbiddenException('User does not belong to a tenant');
    }

    return membership;
  }
}
