import 'dotenv/config';

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET!,
    });
  }

  async validate(payload: { sub: string; email: string }) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: payload.sub,
      },
      include: {
        memberships: {
          include: {
            tenant: true,
            role: true,
          },
        },
        platformRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException('User account is not active');
    }

    // --------------------------------------------------
    // Platform users
    // --------------------------------------------------
    // Platform users don't belong to a tenant, so tenant
    // suspension does not apply to them.
    // --------------------------------------------------

    const hasPlatformRole = user.platformRoles.some(
      (platformRole) => platformRole.role.type === 'PLATFORM',
    );

    if (hasPlatformRole) {
      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
        platformRoles: user.platformRoles,
        memberships: user.memberships,
      };
    }

    // --------------------------------------------------
    // Tenant users
    // --------------------------------------------------
    // A tenant user must have at least one active tenant.
    // Suspended tenants cannot be accessed.
    // --------------------------------------------------

    if (user.memberships.length === 0) {
      throw new UnauthorizedException('User has no tenant membership');
    }

    const hasActiveTenant = user.memberships.some(
      (membership) => membership.tenant.status !== 'SUSPENDED',
    );

    if (!hasActiveTenant) {
      throw new UnauthorizedException('Tenant account is suspended');
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      status: user.status,
      platformRoles: user.platformRoles,
      memberships: user.memberships,
    };
  }
}
