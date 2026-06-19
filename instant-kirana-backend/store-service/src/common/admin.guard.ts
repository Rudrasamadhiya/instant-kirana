import {
  Injectable, CanActivate, ExecutionContext, UnauthorizedException,
} from '@nestjs/common';

/**
 * Protects admin-only routes (store verification).
 * The admin app sends `x-admin-key: <ADMIN_KEY>`.
 * Fails closed: if ADMIN_KEY is not configured, all admin routes are blocked.
 */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const configured = process.env.ADMIN_KEY;
    if (!configured) throw new UnauthorizedException('Admin access not configured');
    if (req.headers['x-admin-key'] !== configured) {
      throw new UnauthorizedException('Invalid admin key');
    }
    return true;
  }
}
