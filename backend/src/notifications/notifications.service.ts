import { Injectable, Logger } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { SendNotificationDto } from './dto/send-notification.dto';

@Injectable()
export class NotificationsService {
    private readonly logger = new Logger(NotificationsService.name);

    constructor(private firebaseService: FirebaseService) { }

    async sendToDevice(dto: SendNotificationDto) {
        const { token, title, body } = dto;

        const message = {
            token,
            notification: { title, body },
        };

        const result = await this.firebaseService.getMessaging().send(message);
        this.logger.log(`Notification sent. Message ID: ${result}`);
        return { success: true, messageId: result };
    }
}