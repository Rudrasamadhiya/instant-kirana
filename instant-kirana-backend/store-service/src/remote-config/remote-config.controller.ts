import { Body, Controller, Get, Param, Put, Query, UseGuards } from '@nestjs/common';
import { RemoteConfigService } from './remote-config.service';
import { AdminGuard } from '../common/admin.guard';

@Controller('app-config')
export class RemoteConfigController {
  constructor(private svc: RemoteConfigService) {}

  /** Apps fetch their SDUI document: GET /app-config?app=customer */
  @Get()
  get(@Query('app') app?: string) {
    return this.svc.get(app || 'customer');
  }

  /** Admin pushes a new document live: PUT /app-config/admin/customer */
  @Put('admin/:app')
  @UseGuards(AdminGuard)
  set(@Param('app') app: string, @Body() body: any) {
    return this.svc.set(app, body?.config ?? body);
  }
}
