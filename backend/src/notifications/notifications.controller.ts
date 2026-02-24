import { Controller, Post, Body } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { SendNotificationDto } from './dto/send-notification.dto';

@Controller('notifications')
export class NotificationsController {
    constructor(private notificationsService: NotificationsService) { }

    @Post('send')
    send(@Body() dto: SendNotificationDto) {
        return this.notificationsService.sendToDevice(dto);
    }
}