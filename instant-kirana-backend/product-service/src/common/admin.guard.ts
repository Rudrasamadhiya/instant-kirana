import {
  Injectable, CanActivate, ExecutionContext, UnauthorizedException,
} from '@nestjs/common';

/** Same x-admin-key scheme as the store service. Fails closed if unset. */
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
