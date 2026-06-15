import { Notification } from '../src/model/index.js';

export const createNotification = async (userId, type, message, relatedId = null, relatedType = null) => {
    try {
        console.log(`🔔 Creating notification for User ${userId}: ${message}`);
        const notification = await Notification.create({
            user_id: userId,
            type,
            message,
            related_id: relatedId,
            related_type: relatedType
        });
        console.log('✅ Notification created:', notification.toJSON());
    } catch (error) {
        console.error('❌ Error creating notification:', error);
    }
};
