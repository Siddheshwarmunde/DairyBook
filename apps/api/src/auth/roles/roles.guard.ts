import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    const hasPlatformRole = user.platformRoles?.some(
      (assignment: any) =>
        assignment.role && requiredRoles.includes(assignment.role.type),
    );

    const hasTenantRole = user.memberships?.some(
      (membership: any) =>
        membership.role && requiredRoles.includes(membership.role.type),
    );

    if (!hasPlatformRole && !hasTenantRole) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
